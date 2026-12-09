import 'dotenv/config';
import express from 'express';
import crypto from 'node:crypto';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateLocalCareerReport } from './server/localCareerEngine.ts';
import {
  auditGitHubRepo,
  compileJdGap,
  evaluateInterviewAnswer,
  evaluateVivaAnswer,
  fetchGitHubRepos,
  generateInterviewQuestions,
  generateParentBrief,
  runPrismCopilot,
  scanLiveOpportunities,
} from './server/prismModules.ts';
import type { CareerIntake } from './src/types/career.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_EDUCATION_STAGES = new Set([
  'high-school',
  'undergraduate',
  'graduate',
  'bootcamp-or-self-taught',
  'early-career-professional',
  'career-switcher',
]);

function cleanTokenList(raw: unknown, maxItems: number, maxLen = 60): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const cleaned: string[] = [];
  for (const item of raw) {
    const text = String(item ?? '')
      .replace(/[\u0000-\u001f\u007f]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, maxLen);
    if (!text || !/[a-zA-Z0-9]/.test(text)) continue;
    const key = text.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    cleaned.push(text);
    if (cleaned.length >= maxItems) break;
  }
  return cleaned;
}

function getSafeError(error: unknown): { status: number; message: string } {
  const statusRaw =
    error && typeof error === 'object' && 'status' in error
      ? Number((error as { status?: unknown }).status)
      : 500;
  const status =
    Number.isInteger(statusRaw) && statusRaw >= 400 && statusRaw < 600 ? statusRaw : 500;
  const message =
    error instanceof Error && error.message
      ? error.message.slice(0, 260)
      : 'An unexpected error occurred while processing your request.';
  return { status, message };
}

const AUTH_COOKIE = 'prism_auth_session';
const AUTH_STATE_COOKIE = 'prism_oauth_state';

function encodeBase64Url(value: string): string {
  return Buffer.from(value, 'utf8').toString('base64url');
}

function decodeBase64Url(value: string): string {
  return Buffer.from(value, 'base64url').toString('utf8');
}

function parseCookies(header: string | undefined): Record<string, string> {
  return Object.fromEntries(
    String(header ?? '')
      .split(';')
      .map((part) => part.trim().split('='))
      .filter(([key, value]) => key && value)
      .map(([key, ...rest]) => [key, decodeURIComponent(rest.join('='))])
  );
}

function signedSession(user: { openId: string; name?: string; email?: string }): string {
  const payload = encodeBase64Url(JSON.stringify({ ...user, iat: Math.floor(Date.now() / 1000) }));
  const secret = process.env.MANUS_JWT_SECRET ?? 'prism-development-session-secret';
  const signature = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  return `${payload}.${signature}`;
}

function readSignedSession(value: string | undefined): { openId: string; name?: string; email?: string } | null {
  if (!value || !value.includes('.')) return null;
  const [payload, signature] = value.split('.');
  const secret = process.env.MANUS_JWT_SECRET ?? 'prism-development-session-secret';
  const expected = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  if (signature.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return null;
  try {
    const parsed = JSON.parse(decodeBase64Url(payload)) as { openId?: string; name?: string; email?: string };
    return parsed.openId ? (parsed as { openId: string; name?: string; email?: string }) : null;
  } catch {
    return null;
  }
}

function cookieHeader(name: string, value: string, maxAge: number): string {
  return `${name}=${encodeURIComponent(value)}; Max-Age=${maxAge}; Path=/; HttpOnly; SameSite=None; Secure`;
}

function publicOrigin(req: express.Request): string {
  const forwardedProto = String(req.headers['x-forwarded-proto'] ?? 'https').split(',')[0];
  const forwardedHost = String(req.headers['x-forwarded-host'] ?? req.headers.host ?? 'localhost:3000').split(',')[0];
  return `${forwardedProto}://${forwardedHost}`;
}

const app = express();
app.disable('x-powered-by');
app.use('/api', (_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  next();
});
app.use(express.json({ limit: '1mb' }));

// Catch malformed JSON request bodies cleanly instead of returning HTML 500
app.use(
  (
    err: unknown,
    _req: express.Request,
    res: express.Response,
    next: express.NextFunction
  ) => {
    if (
      err instanceof SyntaxError &&
      'status' in err &&
      (err as { status?: number }).status === 400
    ) {
      res.status(400).json({ error: 'Malformed JSON in request body.' });
      return;
    }
    next(err);
  }
);

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'prism-careeros', mode: 'built-in-engine' });
});

// Managed account flow: guest mode remains available, while signed-in users use Manus OAuth.
app.get('/api/auth/login', (req, res) => {
  const portal = process.env.MANUS_OAUTH_PORTAL_URL;
  const appId = process.env.MANUS_PROJECT_ID;
  if (!portal || !appId) {
    res.status(503).json({ error: 'Managed sign-in is not configured for this deployment.' });
    return;
  }
  const redirectUri = `${publicOrigin(req)}/api/auth/callback`;
  const nonce = crypto.randomBytes(24).toString('hex');
  const state = encodeBase64Url(JSON.stringify({ redirectUri, nonce, createdAt: Date.now() }));
  res.setHeader('Set-Cookie', cookieHeader(AUTH_STATE_COOKIE, nonce, 600));
  const authUrl = new URL(`${portal.replace(/\/$/, '')}/app-auth`);
  authUrl.searchParams.set('appId', appId);
  authUrl.searchParams.set('redirectUri', redirectUri);
  authUrl.searchParams.set('state', state);
  authUrl.searchParams.set('responseType', 'code');
  res.redirect(authUrl.toString());
});

app.get('/api/auth/callback', async (req, res) => {
  const code = String(req.query.code ?? '');
  const state = String(req.query.state ?? '');
  const cookies = parseCookies(req.headers.cookie);
  if (!code || !state) {
    res.status(400).send('Sign-in could not be completed: missing OAuth response.');
    return;
  }
  try {
    const decoded = JSON.parse(decodeBase64Url(state)) as { redirectUri?: string; nonce?: string; createdAt?: number };
    const expectedRedirect = `${publicOrigin(req)}/api/auth/callback`;
    if (decoded.redirectUri !== expectedRedirect || decoded.nonce !== cookies[AUTH_STATE_COOKIE] || !decoded.createdAt || Date.now() - decoded.createdAt > 10 * 60 * 1000) {
      res.status(400).send('Sign-in could not be completed: invalid or expired state.');
      return;
    }
    const apiUrl = process.env.MANUS_OAUTH_API_URL;
    const clientId = process.env.MANUS_PROJECT_ID;
    if (!apiUrl || !clientId) throw new Error('Managed OAuth environment is unavailable.');
    const exchange = await fetch(`${apiUrl}/webdev.v1.WebDevAuthPublicService/ExchangeToken`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ clientId, grantType: 'authorization_code', code, redirectUri: expectedRedirect }),
    });
    if (!exchange.ok) throw new Error(`OAuth token exchange failed (${exchange.status}).`);
    const token = (await exchange.json()) as { accessToken?: string };
    if (!token.accessToken) throw new Error('OAuth token exchange returned no access token.');
    const identity = await fetch(`${apiUrl}/webdev.v1.WebDevAuthPublicService/GetUserInfo`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ accessToken: token.accessToken }),
    });
    if (!identity.ok) throw new Error(`Identity lookup failed (${identity.status}).`);
    const user = (await identity.json()) as { openId?: string; name?: string; email?: string };
    if (!user.openId) throw new Error('Identity lookup returned no user id.');
    res.setHeader('Set-Cookie', [
      cookieHeader(AUTH_COOKIE, signedSession({ openId: user.openId, name: user.name, email: user.email }), 60 * 60 * 24 * 30),
      cookieHeader(AUTH_STATE_COOKIE, '', 0),
    ]);
    res.redirect('/?account=connected');
  } catch (error) {
    const err = getSafeError(error);
    res.status(502).send(`Sign-in could not be completed: ${err.message}`);
  }
});

app.get('/api/auth/me', (req, res) => {
  const user = readSignedSession(parseCookies(req.headers.cookie)[AUTH_COOKIE]);
  res.json({ authenticated: Boolean(user), user });
});

app.post('/api/auth/logout', (_req, res) => {
  res.setHeader('Set-Cookie', cookieHeader(AUTH_COOKIE, '', 0));
  res.json({ ok: true });
});

app.post('/api/analyze-career', (req, res) => {
  const body = req.body as { intake?: Partial<CareerIntake> } | undefined;
  const intakeInput = body?.intake;

  if (!intakeInput || typeof intakeInput !== 'object') {
    res.status(400).json({ error: 'Missing intake payload.' });
    return;
  }

  const currentSkills = cleanTokenList(intakeInput.currentSkills, 30);
  const interests = cleanTokenList(intakeInput.interests, 20);
  const weeklyHoursAvailable = Number(intakeInput.weeklyHoursAvailable);

  if (currentSkills.length === 0) {
    res.status(400).json({
      error: 'Provide at least one recognizable skill (e.g., Python, Excel, Design).',
    });
    return;
  }
  if (interests.length === 0) {
    res.status(400).json({
      error: 'Provide at least one recognizable area of interest.',
    });
    return;
  }
  if (!Number.isFinite(weeklyHoursAvailable) || weeklyHoursAvailable < 1 || weeklyHoursAvailable > 80) {
    res.status(400).json({ error: 'Weekly hours available must be between 1 and 80.' });
    return;
  }

  const rawStage = String(intakeInput.educationStage ?? 'undergraduate');
  const educationStage = ALLOWED_EDUCATION_STAGES.has(rawStage)
    ? (rawStage as CareerIntake['educationStage'])
    : 'undergraduate';

  const sanitizedIntake: CareerIntake = {
    name: intakeInput.name
      ? String(intakeInput.name).replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, 80) || undefined
      : undefined,
    currentSkills,
    interests,
    educationStage,
    weeklyHoursAvailable: Math.round(weeklyHoursAvailable),
    targetLocation: intakeInput.targetLocation
      ? String(intakeInput.targetLocation).replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, 80) || undefined
      : undefined,
    careerGoalNote: intakeInput.careerGoalNote
      ? String(intakeInput.careerGoalNote).replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, 300) || undefined
      : undefined,
  };

  try {
    const report = generateLocalCareerReport(sanitizedIntake);
    res.json({ report });
  } catch (error) {
    const err = getSafeError(error);
    res.status(err.status).json({ error: err.message });
  }
});

app.get('/api/github/repos/:username', async (req, res) => {
  try {
    const repos = await fetchGitHubRepos(String(req.params.username ?? ''));
    res.json({ repos });
  } catch (error) {
    const err = getSafeError(error);
    res.status(err.status).json({ error: err.message });
  }
});

app.post('/api/github/audit', async (req, res) => {
  const { owner, repo } = (req.body ?? {}) as { owner?: string; repo?: string };
  try {
    const audit = await auditGitHubRepo({
      owner: String(owner ?? ''),
      repo: String(repo ?? ''),
    });
    res.json({ audit });
  } catch (error) {
    const err = getSafeError(error);
    res.status(err.status).json({ error: err.message });
  }
});

app.post('/api/viva/evaluate', async (req, res) => {
  const { question, fileRef, codeSnippet, answer } = (req.body ?? {}) as Record<string, string>;
  if (!answer?.trim()) {
    res.status(400).json({ error: 'Provide an answer before submitting your viva defense.' });
    return;
  }
  try {
    const result = await evaluateVivaAnswer({
      question: String(question ?? ''),
      fileRef: String(fileRef ?? 'source'),
      codeSnippet: String(codeSnippet ?? ''),
      answer: String(answer),
    });
    res.json({ result });
  } catch (error) {
    const err = getSafeError(error);
    res.status(err.status).json({ error: err.message });
  }
});

app.post('/api/jd-gap', async (req, res) => {
  const body = (req.body ?? {}) as {
    jobDescription?: string;
    resumeText?: string;
    verifiedSkills?: string[];
    selfReportedSkills?: string[];
    completedDeliverables?: string[];
  };
  if (!body.jobDescription || body.jobDescription.trim().length < 50) {
    res.status(400).json({ error: 'Paste at least 50 characters of a job or internship description.' });
    return;
  }
  try {
    const analysis = await compileJdGap({
      jobDescription: body.jobDescription,
      resumeText: body.resumeText,
      verifiedSkills: cleanTokenList(body.verifiedSkills, 30),
      selfReportedSkills: cleanTokenList(body.selfReportedSkills, 30),
      completedDeliverables: cleanTokenList(body.completedDeliverables, 20, 120),
    });
    res.json({ analysis });
  } catch (error) {
    const err = getSafeError(error);
    res.status(err.status).json({ error: err.message });
  }
});

app.post('/api/parent-brief', async (req, res) => {
  const body = (req.body ?? {}) as {
    studentName?: string;
    careerTitle?: string;
    language?: 'en' | 'hi' | 'te';
    parentConcern?: string;
    roiSummary?: string;
  };
  const lang = body.language === 'hi' || body.language === 'te' ? body.language : 'en';
  try {
    const brief = await generateParentBrief({
      studentName: String(body.studentName || 'Student').slice(0, 80),
      careerTitle: String(body.careerTitle || 'Technology Career').slice(0, 100),
      language: lang,
      parentConcern: body.parentConcern?.slice(0, 250),
      roiSummary: String(body.roiSummary || '').slice(0, 600),
    });
    res.json({ brief });
  } catch (error) {
    const err = getSafeError(error);
    res.status(err.status).json({ error: err.message });
  }
});

app.post('/api/interview/generate', async (req, res) => {
  const body = (req.body ?? {}) as {
    roleTitle?: string;
    jobDescription?: string;
    verifiedSkills?: string[];
    educationStage?: string;
  };
  try {
    const questions = await generateInterviewQuestions({
      roleTitle: String(body.roleTitle || 'Software Engineer').slice(0, 100),
      jobDescription: body.jobDescription?.slice(0, 3000),
      verifiedSkills: cleanTokenList(body.verifiedSkills, 20),
      educationStage: String(body.educationStage || 'undergraduate'),
    });
    res.json({ questions });
  } catch (error) {
    const err = getSafeError(error);
    res.status(err.status).json({ error: err.message });
  }
});

app.post('/api/interview/evaluate', async (req, res) => {
  const body = (req.body ?? {}) as {
    roleTitle?: string;
    question?: string;
    answer?: string;
    wpm?: number;
    fillerCount?: number;
  };
  if (!body.answer?.trim()) {
    res.status(400).json({ error: 'Provide a spoken or typed answer first.' });
    return;
  }
  try {
    const evaluation = await evaluateInterviewAnswer({
      roleTitle: String(body.roleTitle || 'Target Role'),
      question: String(body.question || ''),
      answer: body.answer,
      wpm: Number(body.wpm) || 120,
      fillerCount: Number(body.fillerCount) || 0,
    });
    res.json({ evaluation });
  } catch (error) {
    const err = getSafeError(error);
    res.status(err.status).json({ error: err.message });
  }
});

app.post('/api/opportunities/scan', async (req, res) => {
  const body = (req.body ?? {}) as {
    roleTitle?: string;
    educationStage?: string;
    location?: string;
    skills?: string[];
  };
  try {
    const opportunities = await scanLiveOpportunities({
      roleTitle: String(body.roleTitle || 'Software & AI'),
      educationStage: String(body.educationStage || 'undergraduate'),
      location: String(body.location || 'India / Global'),
      skills: cleanTokenList(body.skills, 15),
    });
    res.json({ opportunities });
  } catch (error) {
    const err = getSafeError(error);
    res.status(err.status).json({ error: err.message });
  }
});

app.post('/api/copilot', async (req, res) => {
  const body = (req.body ?? {}) as {
    question?: string;
    contextSummary?: string;
    history?: { role: 'user' | 'assistant'; content: string }[];
  };
  if (!body.question?.trim()) {
    res.status(400).json({ error: 'Enter a question for PRISM Copilot.' });
    return;
  }
  try {
    const reply = await runPrismCopilot({
      question: body.question,
      contextSummary: String(body.contextSummary || '').slice(0, 3500),
      history: Array.isArray(body.history) ? body.history.slice(-6) : [],
    });
    res.json({ reply });
  } catch (error) {
    const err = getSafeError(error);
    res.status(err.status).json({ error: err.message });
  }
});

// Never let an unknown API route return the SPA shell with HTTP 200.
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'Unknown PRISM API endpoint.' });
});

async function startServer() {
  const port = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';
  const httpServer = http.createServer(app);
  const hmrDisabled = process.env.DISABLE_HMR === 'true';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: hmrDisabled ? false : true,
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }
  await new Promise<void>((resolve, reject) => {
    httpServer.once('error', reject);
    httpServer.listen(port, '0.0.0.0', () => {
      console.log(`PRISM CareerOS server listening on port ${port}`);
      resolve();
    });
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
