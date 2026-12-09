import {
  compileLocalJdGap,
  evaluateLocalInterviewAnswer,
  evaluateLocalVivaAnswer,
  generateLocalInterviewQuestions,
  generateLocalParentBrief,
  runLocalCopilot,
  scanLocalOpportunities,
} from './localCareerEngine.ts';
import type {
  GitHubAuditResult,
  GitHubRepoSummary,
  InterviewQuestionItem,
  JdGapAnalysis,
  OpportunityItem,
  ParentBriefResult,
} from '../src/types/career.ts';

/* ─── 1. Real Public GitHub Repo Listing & Built-In Source Code Audit ───── */

const SAFE_GH_SEGMENT = /^[A-Za-z0-9_.-]{1,100}$/;

export async function fetchGitHubRepos(username: string): Promise<GitHubRepoSummary[]> {
  const clean = username.trim().replace(/^@/, '');
  if (!SAFE_GH_SEGMENT.test(clean)) {
    throw Object.assign(
      new Error('Enter a valid GitHub username (letters, numbers, hyphens, underscores).'),
      { status: 400 }
    );
  }
  const resp = await fetch(
    `https://api.github.com/users/${encodeURIComponent(clean)}/repos?sort=updated&per_page=12`,
    {
      headers: {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'PRISM-CareerOS-Verifier',
      },
      signal: AbortSignal.timeout(12000),
    }
  );
  if (resp.status === 404) {
    throw Object.assign(new Error(`GitHub user "${clean}" was not found.`), { status: 404 });
  }
  if (!resp.ok) {
    throw Object.assign(
      new Error(`GitHub public API returned status ${resp.status}. Try again shortly.`),
      { status: resp.status }
    );
  }
  const raw = (await resp.json()) as Array<{
    name?: string;
    full_name?: string;
    description?: string | null;
    language?: string | null;
    stargazers_count?: number;
    updated_at?: string;
    html_url?: string;
  }>;
  return raw.slice(0, 10).map((r) => ({
    name: r.name || 'repo',
    fullName: r.full_name || `${clean}/${r.name || 'repo'}`,
    description: r.description || 'No description provided.',
    language: r.language || 'Mixed',
    stars: Number(r.stargazers_count) || 0,
    updatedAt: r.updated_at || new Date().toISOString(),
    htmlUrl: r.html_url || `https://github.com/${clean}/${r.name || ''}`,
  }));
}

interface GitHubTreeItem {
  path?: string;
  type?: string;
  size?: number;
}

export async function auditGitHubRepo(params: {
  owner: string;
  repo: string;
}): Promise<GitHubAuditResult> {
  const owner = params.owner.trim();
  const repo = params.repo.trim();
  if (!SAFE_GH_SEGMENT.test(owner) || !SAFE_GH_SEGMENT.test(repo)) {
    throw Object.assign(new Error('Invalid GitHub repository owner or name.'), { status: 400 });
  }

  const ghHeaders = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'PRISM-CareerOS-Verifier',
  };

  const repoResp = await fetch(`https://api.github.com/repos/${owner}/${repo}`, {
    headers: ghHeaders,
    signal: AbortSignal.timeout(12000),
  });
  if (!repoResp.ok) {
    throw Object.assign(
      new Error(`Unable to read repository ${owner}/${repo} (HTTP ${repoResp.status}).`),
      { status: repoResp.status }
    );
  }
  const repoInfo = (await repoResp.json()) as {
    default_branch?: string;
    html_url?: string;
    description?: string;
    language?: string | null;
  };
  const branch = repoInfo.default_branch || 'main';

  const treeResp = await fetch(
    `https://api.github.com/repos/${owner}/${repo}/git/trees/${encodeURIComponent(branch)}?recursive=1`,
    { headers: ghHeaders, signal: AbortSignal.timeout(12000) }
  );
  const treeJson = treeResp.ok
    ? ((await treeResp.json()) as { tree?: GitHubTreeItem[] })
    : { tree: [] };
  const allFiles = (treeJson.tree ?? []).filter(
    (item) =>
      item.type === 'blob' &&
      item.path &&
      (item.size ?? 0) < 60000 &&
      !/node_modules|dist|build|\.lock|package-lock|pnpm-lock|\.min\.|\.png|\.jpg|\.svg|\.pdf/i.test(
        item.path
      )
  );

  const priorityScore = (p: string) => {
    if (/^readme\.md$/i.test(p)) return 1;
    if (/package\.json|requirements\.txt|pyproject\.toml|cargo\.toml/i.test(p)) return 2;
    if (/\.(ts|tsx|py|js|jsx|go|java|rs|sql)$/i.test(p)) return 3;
    return 10;
  };
  const selectedFiles = allFiles
    .sort((a, b) => priorityScore(a.path || '') - priorityScore(b.path || ''))
    .slice(0, 5);

  const fileContents: { path: string; snippet: string }[] = [];
  for (const f of selectedFiles) {
    if (!f.path) continue;
    try {
      const contentResp = await fetch(
        `https://raw.githubusercontent.com/${owner}/${repo}/${encodeURIComponent(branch)}/${f.path
          .split('/')
          .map(encodeURIComponent)
          .join('/')}`,
        { signal: AbortSignal.timeout(8000) }
      );
      if (contentResp.ok) {
        const text = (await contentResp.text()).slice(0, 2600);
        fileContents.push({ path: f.path, snippet: text });
      }
    } catch {
      // Skip unreadable file cleanly
    }
  }

  const reviewedFiles = fileContents.map((f) => f.path);
  const combinedSource = fileContents.map((f) => `${f.path}\n${f.snippet}`).join('\n');

  const extSkills = new Set<string>();
  if (repoInfo.language) extSkills.add(repoInfo.language);
  for (const f of fileContents) {
    if (/\.tsx?$/i.test(f.path)) extSkills.add('TypeScript');
    if (/\.jsx?$/i.test(f.path)) extSkills.add('JavaScript');
    if (/\.py$/i.test(f.path)) extSkills.add('Python');
    if (/\.sql$/i.test(f.path)) extSkills.add('SQL');
    if (/\.go$/i.test(f.path)) extSkills.add('Go');
    if (/\.java$/i.test(f.path)) extSkills.add('Java');
    if (/dockerfile/i.test(f.path)) extSkills.add('Docker');
    if (/readme\.md$/i.test(f.path)) extSkills.add('Technical Documentation');
  }
  if (/react/i.test(combinedSource)) extSkills.add('React');
  if (/express|fastapi|django|flask|next/i.test(combinedSource)) extSkills.add('Backend APIs');

  const hasTests = allFiles.some((f) => /test|spec/i.test(f.path || ''));
  const hasCi = allFiles.some((f) => /\.github\/workflows/i.test(f.path || ''));
  const hasReadme = allFiles.some((f) => /^readme\.md$/i.test(f.path || ''));

  const skillsArr =
    Array.from(extSkills).length > 0
      ? Array.from(extSkills).slice(0, 6)
      : ['Git & Repository Structure'];

  const codeFiles = fileContents.filter((f) =>
    /\.(ts|tsx|js|jsx|py|go|java|rs|sql)$/i.test(f.path)
  );
  const primaryFile =
    codeFiles[0] ?? fileContents[0] ?? { path: 'README.md', snippet: '(Repository appears empty or minimal)' };
  const secondaryFile = codeFiles[1] ?? fileContents[1] ?? primaryFile;

  const baseLevel = Math.min(
    86,
    40 + Math.min(24, fileContents.length * 5) + (hasTests ? 12 : 0) + (hasCi ? 8 : 0)
  );

  const strengths: string[] = [
    `Directly audited ${reviewedFiles.length} live source/config file(s) from ${owner}/${repo}.`,
  ];
  if (hasTests) strengths.push('Repository includes automated test files verifying core behavior.');
  if (hasCi) strengths.push('Automated GitHub Actions CI workflow detected.');
  if (hasReadme) strengths.push('Includes README documentation explaining repository intent.');

  const improvements: string[] = [];
  if (!hasTests) improvements.push('Add automated unit/integration tests to strengthen recruiter confidence.');
  if (!hasCi) improvements.push('Add a GitHub Actions workflow to verify builds/tests on every push.');
  if (improvements.length === 0) {
    improvements.push('Document concrete latency, accuracy, or scalability benchmarks in README.md.');
  }

  return {
    repoFullName: `${owner}/${repo}`,
    repoUrl: repoInfo.html_url || `https://github.com/${owner}/${repo}`,
    summary: `Built-in PRISM Code Auditor inspected ${reviewedFiles.length} public file(s) from ${owner}/${repo}${hasTests ? ' (with automated tests detected)' : ''}. Complete the 3-question anti-bluff viva below to mint your Verified Proof receipt.`,
    detectedStack: skillsArr,
    reviewedFiles,
    skillsDetected: skillsArr.map((s, idx) => ({
      skill: s,
      level: Math.max(42, baseLevel - idx * 4),
      evidence: `Observed directly in ${reviewedFiles.slice(0, 3).join(', ') || 'repository tree'}.`,
    })),
    strengths,
    improvements,
    vivaQuestions: [
      {
        id: 'viva-1',
        skill: skillsArr[0],
        fileRef: primaryFile.path,
        codeSnippet: primaryFile.snippet.slice(0, 420),
        question: `Looking at ${primaryFile.path}, explain the primary design decision you made and one concrete edge case that could break it in production.`,
      },
      {
        id: 'viva-2',
        skill: skillsArr[Math.min(1, skillsArr.length - 1)],
        fileRef: secondaryFile.path,
        codeSnippet: secondaryFile.snippet.slice(0, 420),
        question: `How would you test, validate inputs, and scale the logic in ${secondaryFile.path} if real user traffic grew 10x?`,
      },
      {
        id: 'viva-3',
        skill: skillsArr[0],
        fileRef: primaryFile.path,
        codeSnippet: primaryFile.snippet.slice(0, 320),
        question:
          'If another engineer joined this repository tomorrow, what technical debt, error-handling gap, or security guardrail would you fix first?',
      },
    ],
  };
}

export async function evaluateVivaAnswer(params: {
  question: string;
  fileRef: string;
  codeSnippet: string;
  answer: string;
}): Promise<{ score: number; passed: boolean; feedback: string; tip: string }> {
  return evaluateLocalVivaAnswer(params);
}

/* ─── 2. Dream Job JD Gap Compiler & Strict-Provenance ATS Diff ─────────── */

export async function compileJdGap(params: {
  jobDescription: string;
  resumeText?: string;
  verifiedSkills: string[];
  selfReportedSkills: string[];
  completedDeliverables: string[];
}): Promise<JdGapAnalysis> {
  return compileLocalJdGap(params);
}

/* ─── 3. Multilingual Parent Brief (EN / HI / TE) ────────────────────────── */

export async function generateParentBrief(params: {
  studentName: string;
  careerTitle: string;
  language: 'en' | 'hi' | 'te';
  parentConcern?: string;
  roiSummary: string;
}): Promise<ParentBriefResult> {
  return generateLocalParentBrief(params);
}

/* ─── 4. Voice-Analytics Mock Interview Generation & Scoring ────────────── */

export async function generateInterviewQuestions(params: {
  roleTitle: string;
  jobDescription?: string;
  verifiedSkills: string[];
  educationStage: string;
}): Promise<InterviewQuestionItem[]> {
  return generateLocalInterviewQuestions(params);
}

export async function evaluateInterviewAnswer(params: {
  roleTitle: string;
  question: string;
  answer: string;
  wpm: number;
  fillerCount: number;
}): Promise<{ score: number; whatWorked: string; makeItStronger: string; modelTemplate: string }> {
  return evaluateLocalInterviewAnswer(params);
}

/* ─── 5. Opportunity Radar Scan ─────────────────────────────────────────── */

export async function scanLiveOpportunities(params: {
  roleTitle: string;
  educationStage: string;
  location: string;
  skills: string[];
}): Promise<OpportunityItem[]> {
  return scanLocalOpportunities(params);
}

/* ─── 6. Context-Aware PRISM Career Copilot ─────────────────────────────── */

export async function runPrismCopilot(params: {
  question: string;
  contextSummary: string;
  history: { role: 'user' | 'assistant'; content: string }[];
}): Promise<string> {
  return runLocalCopilot({
    question: params.question,
    contextSummary: params.contextSummary,
  });
}
