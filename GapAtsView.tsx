import { useState } from 'react';
import {
  Check,
  Copy,
  FileText,
  Flame,
  PlusCircle,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Target,
  X,
} from 'lucide-react';
import type {
  CareerOSState,
  CareerProgressState,
  CareerReport,
  JdGapAnalysis,
} from '../types/career';
import {
  roastAndBoostResume,
  SAMPLE_MESSY_RESUME,
  type ResumeRoastResult,
  type RoastTone,
} from '../utils/funEngines';

interface GapAtsViewProps {
  report: CareerReport | null;
  progress: CareerProgressState;
  osState: CareerOSState;
  onSaveJdAnalysis: (analysis: JdGapAnalysis) => void;
  onInjectSprintToRoadmap: (analysis: JdGapAnalysis) => void;
  onUpdateBulletStatus: (analysisId: string, bulletId: string, status: 'accepted' | 'rejected') => void;
  onResumeRoasted?: (score: number, grade: string) => void;
}

const SAMPLE_JD = `Role: Applied AI & Backend Engineering Intern (Summer 2026) — Hyderabad / Bengaluru
About the Role:
We are looking for an undergraduate engineering intern to build reliable AI-assisted workflows and typed backend APIs.
Requirements:
- Strong fundamentals in TypeScript or Python and REST API design
- Hands-on SQL and PostgreSQL schema/query optimization
- Experience writing automated tests (Vitest, Jest, or Pytest)
- Familiarity with Docker containerization and CI/CD pipelines
- Understanding of LLM structured outputs, evaluation harnesses, and latency/error handling
Nice to have:
- React / Next.js dashboard experience and Redis caching`;

const KNOWN_KEYWORDS = [
  'TypeScript',
  'Python',
  'SQL',
  'PostgreSQL',
  'React',
  'Docker',
  'CI/CD',
  'Vitest',
  'Jest',
  'Pytest',
  'REST API',
  'LLM',
  'Evaluation',
  'Redis',
  'Node.js',
  'Figma',
  'Git',
  'System Design',
  'FastAPI',
  'Express',
];

export function GapAtsView({
  report,
  progress,
  osState,
  onSaveJdAnalysis,
  onInjectSprintToRoadmap,
  onUpdateBulletStatus,
  onResumeRoasted,
}: GapAtsViewProps) {
  const [studioTab, setStudioTab] = useState<'roast' | 'jd-gap'>('roast');
  const [roastInput, setRoastInput] = useState('');
  const [roastTone, setRoastTone] = useState<RoastTone>('friendly');
  const [roastResult, setRoastResult] = useState<ResumeRoastResult | null>(null);
  const [copiedBoost, setCopiedBoost] = useState(false);

  const [jdText, setJdText] = useState('');
  const [resumeText, setResumeText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const activeAnalysis = osState.jdAnalyses[0] ?? null;

  const verifiedSkills = osState.verifiedProofs.map((p) => p.skill);
  const selfReportedSkills = [
    ...(report?.intakeSnapshot.currentSkills ?? []),
    ...progress.bridgedSkills,
  ];

  const buildLocalDeterministicJdAnalysis = (jd: string): JdGapAnalysis => {
    const jdLower = jd.toLowerCase();
    const detected = KNOWN_KEYWORDS.filter((kw) => jdLower.includes(kw.toLowerCase()));
    const keywords = detected.length > 0 ? detected : ['Python', 'SQL', 'TypeScript', 'Docker', 'Testing'];

    const verifiedLower = verifiedSkills.map((s) => s.toLowerCase());
    const selfLower = selfReportedSkills.map((s) => s.toLowerCase());

    const matchedKeywords: JdGapAnalysis['matchedKeywords'] = [];
    const missingKeywords: JdGapAnalysis['missingKeywords'] = [];

    let weightedHits = 0;
    for (const kw of keywords) {
      const k = kw.toLowerCase();
      if (verifiedLower.some((v) => v.includes(k) || k.includes(v))) {
        matchedKeywords.push({ keyword: kw, status: 'verified' });
        weightedHits += 1.0;
      } else if (selfLower.some((s) => s.includes(k) || k.includes(s))) {
        matchedKeywords.push({ keyword: kw, status: 'self-reported' });
        weightedHits += 0.55;
      } else {
        missingKeywords.push({
          keyword: kw,
          priority: missingKeywords.length < 2 ? 'critical' : 'high',
          reason: `Explicitly requested in target JD and not yet verified in your profile.`,
        });
      }
    }

    const hireabilityScore = Math.max(
      22,
      Math.min(96, Math.round((weightedHits / Math.max(1, keywords.length)) * 100))
    );
    const atsKeywordScore = Math.round((matchedKeywords.length / Math.max(1, keywords.length)) * 100);

    const roleMatch = /role:\s*([^\n]+)/i.exec(jd);
    const roleTitle = roleMatch ? roleMatch[1].trim().slice(0, 70) : 'Target Internship / Role';

    const topMissing = missingKeywords.slice(0, 4);
    const fourWeekSprint = [1, 2, 3, 4].map((wk) => {
      const skill = topMissing[wk - 1]?.keyword ?? matchedKeywords[0]?.keyword ?? 'Portfolio Testing';
      return {
        week: wk,
        focus: skill,
        taskTitle: `Week ${wk} JD Sprint: Build & test ${skill} deliverable`,
        deliverable: `Public repository proof demonstrating ${skill} aligned to target JD`,
        estimatedHours: 6,
      };
    });

    const hasVerified = verifiedSkills.length > 0;
    const groundedSkill = hasVerified
      ? verifiedSkills[0]
      : selfReportedSkills[0] || 'core technical skills';
    const completedCount = progress.completedTaskIds.length;
    const bulletDiffs = [
      {
        id: `diff-1-${Date.now()}`,
        original: report?.careerCard.resumeBullets[0] || 'Worked on coding projects using web and backend technologies.',
        suggested: hasVerified
          ? `Applied PRISM-verified ${groundedSkill} fundamentals to build structured, tested workflows matching ${matchedKeywords.slice(0, 3).map((m) => m.keyword).join(', ') || 'target role'} requirements.`
          : `Practiced ${groundedSkill} fundamentals aligned with ${matchedKeywords.slice(0, 3).map((m) => m.keyword).join(', ') || 'target role'} workflows (pass Proof Studio to upgrade to Verified).`,
        reason: hasVerified
          ? 'Strictly grounded in a verified proof receipt—aligns ATS vocabulary without fabricating unbuilt sprint projects.'
          : 'Grounded strictly in self-reported skills without claiming unverified proof.',
        groundedInVerifiedSkill: hasVerified,
        status: 'pending' as const,
      },
      {
        id: `diff-2-${Date.now()}`,
        original: report?.careerCard.resumeBullets[1] || 'Completed coursework and student exercises.',
        suggested:
          completedCount > 0
            ? `Completed ${completedCount} structured roadmap milestone(s) using ${selfReportedSkills.slice(0, 3).join(', ') || 'core engineering tooling'} with clear verification checkpoints.`
            : `Building hands-on portfolio work using ${selfReportedSkills.slice(0, 3).join(', ') || 'core engineering tooling'} (complete roadmap milestones to log shipped deliverables).`,
        reason: 'Improves recruiter scannability while staying 100% truthful to actual completed milestones.',
        groundedInVerifiedSkill: false,
        status: 'pending' as const,
      },
    ];

    return {
      id: `jd-${Date.now()}`,
      createdAt: new Date().toISOString(),
      roleTitle,
      companyName: 'Target Employer',
      hireabilityScore,
      atsKeywordScore,
      verdict:
        hireabilityScore >= 72
          ? 'Strong shortlist readiness—verify 1–2 remaining critical skills to stand out.'
          : 'Clear gap path identified: verified skills count 1.0x while self-reported skills count ~0.55x.',
      matchedKeywords,
      missingKeywords,
      fourWeekSprint,
      bulletDiffs,
      sprintInjected: false,
    };
  };

  const handleCompile = async () => {
    if (jdText.trim().length < 50) {
      setError('Paste at least 50 characters of a real job or internship description (or load the sample JD).');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const completedDeliverables = report
        ? [
            ...report.roadmap[30].tasks,
            ...report.roadmap[60].tasks,
            ...report.roadmap[90].tasks,
          ]
            .filter((t) => progress.completedTaskIds.includes(t.id))
            .map((t) => t.deliverable)
        : [];

      const resp = await fetch('/api/jd-gap', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          jobDescription: jdText,
          resumeText: resumeText.trim() || undefined,
          verifiedSkills,
          selfReportedSkills,
          completedDeliverables,
        }),
      });
      const data = (await resp.json()) as { analysis?: JdGapAnalysis; error?: string };
      if (!resp.ok || !data.analysis) {
        onSaveJdAnalysis(buildLocalDeterministicJdAnalysis(jdText));
      } else {
        onSaveJdAnalysis(data.analysis);
      }
    } catch {
      onSaveJdAnalysis(buildLocalDeterministicJdAnalysis(jdText));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
            <Target className="h-3.5 w-3.5" aria-hidden="true" />
            Resume Roast &amp; Boost · Strict-Provenance ATS Engine
          </span>
          <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Resume Roast &amp; Boost + JD Gap Compiler
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Paste your resume for an instant friendly critique and boosted rewrite, or compile any target Job Description for ATS keyword diffs and a 4-week roadmap sprint.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setStudioTab('roast')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition-all ${
              studioTab === 'roast' ? 'prism-cta text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Flame className="h-3.5 w-3.5" />
            Resume Roast &amp; Boost
          </button>
          <button
            type="button"
            onClick={() => setStudioTab('jd-gap')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition-all ${
              studioTab === 'jd-gap' ? 'prism-cta text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Target className="h-3.5 w-3.5" />
            JD Gap &amp; ATS Diff
          </button>
        </div>
      </div>

      {/* RESUME ROAST & BOOST MODE */}
      {studioTab === 'roast' && (
        <div className="space-y-5">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-bold text-slate-700 mr-1">Roast Style:</span>
                {(
                  [
                    { id: 'friendly', label: 'Friendly Mentor' },
                    { id: 'brutal', label: 'Honest Recruiter' },
                    { id: 'hype', label: 'Hype Coach' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setRoastTone(item.id)}
                    className={`rounded-full px-3 py-1 text-xs font-bold transition-all ${
                      roastTone === item.id
                        ? 'prism-cta text-white'
                        : 'border border-slate-200 bg-slate-50 text-slate-700'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setRoastInput(SAMPLE_MESSY_RESUME)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:border-blue-300"
              >
                Load Sample Resume
              </button>
            </div>

            <textarea
              value={roastInput}
              onChange={(e) => setRoastInput(e.target.value)}
              rows={7}
              placeholder="Paste your resume text here (summary, projects, experience, skills)..."
              className="w-full rounded-xl border border-slate-200 p-3.5 text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-slate-500">
                Checks clichés, passive verbs, quantified impact, proof links, and rewrites an upgraded version instantly.
              </p>
              <button
                type="button"
                disabled={!roastInput.trim()}
                onClick={() => {
                  const res = roastAndBoostResume(roastInput, roastTone);
                  setRoastResult(res);
                  onResumeRoasted?.(res.score, res.grade);
                }}
                className="prism-cta inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold text-white disabled:opacity-50"
              >
                <Flame className="h-4 w-4" />
                Roast &amp; Boost My Resume (+40 XP)
              </button>
            </div>
          </section>

          {roastResult && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Roast Critique Column */}
              <section className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
                <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <p className="text-[11px] font-bold uppercase text-rose-600">Resume Roast Score</p>
                    <h2 className="font-display text-2xl font-extrabold text-slate-900">
                      {roastResult.score}/100 · Grade {roastResult.grade}
                    </h2>
                  </div>
                  <div className="text-right text-xs text-slate-600 space-y-0.5">
                    <div>Metrics Found: <strong>{roastResult.metricsFound}</strong></div>
                    <div>Buzzwords Caught: <strong>{roastResult.buzzwordsCaught.length}</strong></div>
                  </div>
                </div>

                <p className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs font-semibold text-amber-900">
                  {roastResult.headline}
                </p>

                <div className="space-y-2.5">
                  {roastResult.roastLines.map((line) => (
                    <div
                      key={line.label}
                      className={`rounded-xl border p-3 text-xs space-y-1 ${
                        line.severity === 'win'
                          ? 'border-emerald-200 bg-emerald-50/70'
                          : line.severity === 'high'
                            ? 'border-rose-200 bg-rose-50/70'
                            : 'border-amber-200 bg-amber-50/70'
                      }`}
                    >
                      <p className="font-bold text-slate-900">{line.label}</p>
                      <p className="text-slate-700">{line.issue}</p>
                      <p className="font-semibold text-blue-700">Boost Fix: {line.fix}</p>
                    </div>
                  ))}
                </div>
              </section>

              {/* Boosted Improved Resume Column */}
              <section className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-bold uppercase text-emerald-700">Boosted Version</p>
                    <h2 className="font-display text-lg font-bold text-slate-900">
                      Upgraded Impact-First Resume
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard?.writeText(roastResult.improvedResumeText);
                      setCopiedBoost(true);
                      window.setTimeout(() => setCopiedBoost(false), 2000);
                    }}
                    className="prism-cta inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-white"
                  >
                    {copiedBoost ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedBoost ? 'Copied!' : 'Copy Boosted'}
                  </button>
                </div>

                <pre className="whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono-tabular text-[11px] leading-relaxed text-slate-800 max-h-[420px] overflow-y-auto">
                  {roastResult.improvedResumeText}
                </pre>
                <p className="text-[11px] text-slate-500">
                  Tip: Replace bracketed placeholders like <code>[X%]</code> or <code>[N+]</code> with your real measured numbers so every bullet stays 100% truthful.
                </p>
              </section>
            </div>
          )}
        </div>
      )}

      {studioTab === 'jd-gap' && (
        <div className="space-y-6">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setJdText(SAMPLE_JD)}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
            >
              Load Sample SDE / AI JD
            </button>
          </div>

      {/* Input Panel */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7 space-y-1.5">
            <label className="text-xs font-semibold text-slate-700" htmlFor="jd-input">
              Target Job or Internship Description (Required)
            </label>
            <textarea
              id="jd-input"
              value={jdText}
              onChange={(e) => setJdText(e.target.value)}
              rows={7}
              placeholder="Paste full job description, required skills, and responsibilities..."
              className="w-full rounded-xl border border-slate-200 p-3.5 text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div className="lg:col-span-5 space-y-1.5">
            <label className="text-xs font-semibold text-slate-700" htmlFor="resume-input">
              Existing Resume Bullets (Optional — for Side-by-Side Diff)
            </label>
            <textarea
              id="resume-input"
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              rows={7}
              placeholder="Optional: paste your current resume text or bullets to rewrite them truthfully against this JD..."
              className="w-full rounded-xl border border-slate-200 p-3.5 text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>
              <strong>Provenance Lock Active:</strong> Future sprint projects are never written into resume bullets as completed work.
            </span>
          </div>
          <button
            type="button"
            disabled={loading}
            onClick={handleCompile}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            {loading ? 'Compiling JD Gaps & ATS Diff…' : 'Compile Hireability & 4-Week Sprint'}
          </button>
        </div>

        {error && (
          <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs text-rose-800">
            {error}
          </p>
        )}
      </section>

      {/* Output Report */}
      {activeAnalysis && (
        <div className="space-y-6">
          {/* Score Strip + ATS Heatmap */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900">
                  {activeAnalysis.roleTitle}
                </h2>
                <p className="mt-1 text-xs text-slate-600 max-w-2xl">{activeAnalysis.verdict}</p>
              </div>
              <div className="flex items-center gap-5">
                <div className="text-right">
                  <div className="font-mono-tabular text-3xl font-bold text-blue-600">
                    {activeAnalysis.hireabilityScore}
                    <span className="text-sm text-slate-400">/100</span>
                  </div>
                  <div className="text-[11px] font-medium text-slate-500">Verified Hireability</div>
                </div>
                <div className="text-right">
                  <div className="font-mono-tabular text-3xl font-bold text-slate-900">
                    {activeAnalysis.atsKeywordScore}%
                  </div>
                  <div className="text-[11px] font-medium text-slate-500">ATS Keyword Cover</div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="space-y-2">
                <p className="font-bold text-slate-900">Matched Keywords (Verified 1.0x vs. Claimed 0.5x)</p>
                <div className="flex flex-wrap gap-1.5">
                  {activeAnalysis.matchedKeywords.map((m) => (
                    <span
                      key={m.keyword}
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-semibold ${
                        m.status === 'verified'
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                          : 'border-blue-200 bg-blue-50 text-blue-800'
                      }`}
                    >
                      {m.status === 'verified' && <ShieldCheck className="h-3 w-3" />}
                      {m.keyword}
                    </span>
                  ))}
                  {activeAnalysis.matchedKeywords.length === 0 && (
                    <span className="text-slate-500">No direct keyword overlap yet.</span>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <p className="font-bold text-slate-900">Missing ATS & Technical Gaps</p>
                <div className="flex flex-wrap gap-1.5">
                  {activeAnalysis.missingKeywords.map((m) => (
                    <span
                      key={m.keyword}
                      title={m.reason}
                      className={`rounded-full border px-2.5 py-1 font-semibold ${
                        m.priority === 'critical'
                          ? 'border-rose-300 bg-rose-50 text-rose-800'
                          : 'border-amber-300 bg-amber-50 text-amber-900'
                      }`}
                    >
                      {m.keyword} · {m.priority}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Side-by-Side Truthful Resume Bullet Diff */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-blue-600" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-slate-900">
                Side-by-Side Truthful ATS Resume Diff
              </h2>
            </div>
            <p className="text-xs text-slate-600">
              Review each suggested bullet rewrite. Clicking <strong>Accept</strong> adds it directly to your Proof Passport / Career Card.
            </p>

            <div className="space-y-3">
              {activeAnalysis.bulletDiffs.map((diff) => (
                <div
                  key={diff.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3 text-xs"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="rounded-lg border border-rose-200 bg-rose-50/50 p-3">
                      <p className="text-[10px] font-bold uppercase text-rose-700">Before</p>
                      <p className="mt-1 text-slate-700 leading-relaxed">{diff.original}</p>
                    </div>
                    <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-3">
                      <div className="flex items-center justify-between">
                        <p className="text-[10px] font-bold uppercase text-emerald-700">Suggested ATS Upgrade</p>
                        {diff.groundedInVerifiedSkill ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700">
                            <ShieldCheck className="h-3 w-3" /> Verified Grounding
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-700">
                            <ShieldAlert className="h-3 w-3" /> Verify skill in Proof Studio
                          </span>
                        )}
                      </div>
                      <p className="mt-1 font-medium text-slate-900 leading-relaxed">{diff.suggested}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] text-slate-500">{diff.reason}</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onUpdateBulletStatus(activeAnalysis.id, diff.id, 'accepted')}
                        className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 font-semibold ${
                          diff.status === 'accepted'
                            ? 'bg-emerald-600 text-white'
                            : 'border border-emerald-300 bg-white text-emerald-800 hover:bg-emerald-50'
                        }`}
                      >
                        <Check className="h-3.5 w-3.5" />
                        {diff.status === 'accepted' ? 'Accepted to Passport' : 'Accept Edit'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onUpdateBulletStatus(activeAnalysis.id, diff.id, 'rejected')}
                        className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 font-semibold ${
                          diff.status === 'rejected'
                            ? 'bg-slate-700 text-white'
                            : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        <X className="h-3.5 w-3.5" />
                        Reject
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 4-Week Targeted Sprint + Roadmap Injection */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  4-Week Targeted Gap-Closure Sprint
                </h2>
                <p className="text-xs text-slate-600">
                  Ship these deliverables to bridge missing JD keywords—inject straight into your Day 1–30 GPS Roadmap.
                </p>
              </div>
              <button
                type="button"
                disabled={Boolean(activeAnalysis.sprintInjected) || !report}
                onClick={() => onInjectSprintToRoadmap(activeAnalysis)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold transition-colors ${
                  activeAnalysis.sprintInjected
                    ? 'bg-emerald-100 text-emerald-800 cursor-default'
                    : 'bg-slate-900 text-white hover:bg-blue-700 disabled:opacity-40'
                }`}
              >
                {activeAnalysis.sprintInjected ? (
                  <>
                    <Check className="h-4 w-4" /> Injected into GPS Roadmap
                  </>
                ) : (
                  <>
                    <PlusCircle className="h-4 w-4" /> Inject 4-Week Sprint to Roadmap
                  </>
                )}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              {activeAnalysis.fourWeekSprint.map((w) => (
                <div key={w.week} className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono-tabular font-bold text-blue-700">WEEK {w.week}</span>
                    <span className="font-mono-tabular text-slate-500">{w.estimatedHours}h</span>
                  </div>
                  <p className="font-bold text-slate-900">{w.focus}</p>
                  <p className="text-slate-700">{w.taskTitle}</p>
                  <p className="text-[11px] text-slate-500">
                    <strong>Ship:</strong> {w.deliverable}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
        </div>
      )}
    </div>
  );
}
