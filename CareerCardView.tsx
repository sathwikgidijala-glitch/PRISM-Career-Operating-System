import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Code2,
  Copy,
  Download,
  Pencil,
  Printer,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import type { CareerOSState, CareerProgressState, CareerReport } from '../types/career';
import {
  type CareerCardFormat,
  transformReportToCareerCard,
} from '../utils/careerCardTransform';

interface CareerCardViewProps {
  report: CareerReport;
  progress: CareerProgressState;
  osState: CareerOSState;
  onBackToAnalysis: () => void;
}

const FORMAT_OPTIONS: { id: CareerCardFormat; label: string }[] = [
  { id: 'resume', label: 'Resume Brief' },
  { id: 'linkedin', label: 'LinkedIn Spotlight' },
  { id: 'mentor-pitch', label: 'Mentor Pitch' },
];

export const CareerCardView: React.FC<CareerCardViewProps> = ({
  report,
  progress,
  osState,
  onBackToAnalysis,
}) => {
  const [selectedRank, setSelectedRank] = useState<number>(
    report.careerPaths[0]?.rank ?? 1
  );
  const [format, setFormat] = useState<CareerCardFormat>('resume');
  const [isEditing, setIsEditing] = useState(false);
  const [showJsonTransform, setShowJsonTransform] = useState(false);
  const [copiedType, setCopiedType] = useState<'bullets' | 'markdown' | 'json' | null>(null);

  // User overrides keyed by `${rank}:${format}` so switching paths/formats recomputes cleanly
  const [overrides, setOverrides] = useState<
    Record<string, { headline?: string; bullets?: [string, string, string] }>
  >({});

  const transformedCard = useMemo(
    () =>
      transformReportToCareerCard(
        report,
        { targetPathRank: selectedRank, format },
        progress
      ),
    [report, selectedRank, format, progress]
  );

  const overrideKey = `${selectedRank}:${format}`;
  const activeOverride = overrides[overrideKey];
  const displayHeadline = activeOverride?.headline ?? transformedCard.headline;
  const displayBullets: [string, string, string] =
    activeOverride?.bullets ?? transformedCard.resumeBullets;

  const displayName = report.intakeSnapshot.name?.trim() || 'Candidate Profile';

  const updateHeadlineOverride = (value: string) => {
    setOverrides((prev) => ({
      ...prev,
      [overrideKey]: {
        ...prev[overrideKey],
        headline: value,
      },
    }));
  };

  const updateBulletOverride = (index: 0 | 1 | 2, value: string) => {
    setOverrides((prev) => {
      const base: [string, string, string] = [
        ...(prev[overrideKey]?.bullets ?? transformedCard.resumeBullets),
      ] as [string, string, string];
      base[index] = value;
      return {
        ...prev,
        [overrideKey]: {
          ...prev[overrideKey],
          bullets: base,
        },
      };
    });
  };

  const resetOverrides = () => {
    setOverrides((prev) => {
      const next = { ...prev };
      delete next[overrideKey];
      return next;
    });
  };

  const exportedCardPayload = useMemo(
    () => ({
      targetRole: transformedCard.targetRole,
      headline: displayHeadline,
      resumeBullets: displayBullets,
      acceptedAtsBullets: osState.acceptedResumeBullets,
      roadmapSummary: transformedCard.roadmapSummary,
      verifiedProofReceipts: osState.verifiedProofs.map((p) => ({
        skill: p.skill,
        method: p.method,
        score: p.score,
        artifact: p.artifactTitle,
        hash: p.verificationHash,
        verifiedAt: p.verifiedAt,
      })),
      selfReportedAndActiveSkills: transformedCard.topVerifiedSkills,
      matchScore: transformedCard.matchScore,
      sourcePathRank: transformedCard.sourcePathRank,
      format: transformedCard.format,
      phaseMilestones: transformedCard.phaseMilestones,
      groundedSources: transformedCard.relevantCitations.map((c) => ({
        title: c.title,
        source: c.source,
        url: c.url,
      })),
    }),
    [transformedCard, displayHeadline, displayBullets, osState.acceptedResumeBullets, osState.verifiedProofs]
  );

  const buildMarkdownBrief = (): string => {
    const proofLines =
      osState.verifiedProofs.length > 0
        ? osState.verifiedProofs.map(
            (p) => `- **${p.skill} (${p.score}/100)** — ${p.artifactTitle} (\`${p.verificationHash}\`)`
          )
        : ['- No verified proof receipts recorded yet.'];

    return [
      `# ${displayName} — ${transformedCard.targetRole}`,
      `**Headline:** ${displayHeadline}`,
      `**PRISM Alignment:** ${transformedCard.matchScore}/100 · **Market:** ${report.intakeSnapshot.targetLocation || 'Global'}`,
      '',
      '## Key Impact Bullets',
      ...displayBullets.map((b) => `- ${b}`),
      '',
      ...(osState.acceptedResumeBullets.length > 0
        ? ['## Accepted Truthful ATS Upgrades', ...osState.acceptedResumeBullets.map((b) => `- ${b}`), '']
        : []),
      '## 90-Day Execution Summary',
      transformedCard.roadmapSummary,
      '',
      ...transformedCard.phaseMilestones.map(
        (m) => `- **Day ${m.day} (${m.phaseTitle}):** ${m.deliverable}`
      ),
      '',
      '## Proven & Verified Skill Receipts',
      ...proofLines,
      '',
      '## Self-Reported & Active Baseline Skills',
      transformedCard.topVerifiedSkills.join(' · '),
    ].join('\n');
  };

  const handleCopyBullets = async () => {
    try {
      await navigator.clipboard.writeText(
        displayBullets.map((b) => `• ${b}`).join('\n')
      );
      setCopiedType('bullets');
      setTimeout(() => setCopiedType(null), 2000);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  const handleCopyMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(buildMarkdownBrief());
      setCopiedType('markdown');
      setTimeout(() => setCopiedType(null), 2000);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  const handleCopyCardJson = async () => {
    try {
      await navigator.clipboard.writeText(
        JSON.stringify(exportedCardPayload, null, 2)
      );
      setCopiedType('json');
      setTimeout(() => setCopiedType(null), 2000);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify(exportedCardPayload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `prism-career-card-rank${selectedRank}-${format}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    setIsEditing(false);
    setTimeout(() => window.print(), 50);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10 space-y-8">
      {/* Header & Export Toolbar */}
      <div className="no-print flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="space-y-1">
          <p className="text-xs font-medium text-slate-500">
            Career Card Generator · Live Transform from CareerReport JSON
          </p>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            PRISM Proof Passport & Career Card
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onBackToAnalysis}
            className="inline-flex min-h-[44px] sm:min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back</span>
          </button>

          <button
            type="button"
            onClick={handleCopyMarkdown}
            className="inline-flex min-h-[44px] sm:min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            {copiedType === 'markdown' ? (
              <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{copiedType === 'markdown' ? 'Copied Brief' : 'Copy Markdown'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadJson}
            className="inline-flex min-h-[44px] sm:min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Export Card JSON</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex min-h-[44px] sm:min-h-[40px] items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 whitespace-nowrap shrink-0"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Print / Save PDF</span>
          </button>
        </div>
      </div>

      {/* Transform Controls Strip */}
      <div className="no-print flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center">
          {/* Path Switcher */}
          {report.careerPaths.length > 0 && (
            <div className="space-y-1 min-w-0">
              <span className="block text-[11px] font-semibold text-slate-500">
                Source Career Path (from JSON)
              </span>
              <div
                role="group"
                aria-label="Select career path to project onto Career Card"
                className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1"
              >
                {report.careerPaths.map((path) => {
                  const active = selectedRank === path.rank;
                  return (
                    <button
                      key={path.rank}
                      type="button"
                      onClick={() => setSelectedRank(path.rank)}
                      className={`min-h-[38px] sm:min-h-[32px] max-w-[230px] sm:max-w-none truncate rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      #{path.rank} {path.title}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Format Switcher */}
          <div className="space-y-1">
            <span className="block text-[11px] font-semibold text-slate-500">
              Output Format Transform
            </span>
            <div
              role="group"
              aria-label="Select Career Card format"
              className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1"
            >
              {FORMAT_OPTIONS.map((opt) => {
                const active = format === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFormat(opt.id)}
                    className={`min-h-[38px] sm:min-h-[32px] rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {activeOverride && (
            <button
              type="button"
              onClick={resetOverrides}
              className="inline-flex min-h-[40px] sm:min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset Edits</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsEditing((e) => !e)}
            aria-pressed={isEditing}
            className={`inline-flex min-h-[40px] sm:min-h-[36px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              isEditing
                ? 'border-blue-600 bg-blue-50 text-blue-800'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isEditing ? 'Done Polishing' : 'Polish Text'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowJsonTransform((s) => !s)}
            aria-pressed={showJsonTransform}
            className={`inline-flex min-h-[40px] sm:min-h-[36px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              showJsonTransform
                ? 'border-slate-900 bg-slate-900 text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{showJsonTransform ? 'Hide JSON' : 'Inspect JSON'}</span>
          </button>
        </div>
      </div>

      {/* Optional JSON Transform Inspector */}
      {showJsonTransform && (
        <section className="no-print rounded-xl border border-slate-200 bg-slate-900 p-5 sm:p-6 text-slate-100 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-sm font-semibold text-white">
                Transformed ShareableCareerCard JSON
              </h2>
              <p className="text-xs text-slate-400">
                Derived deterministically from CareerReport.careerPaths[{Math.max(0, selectedRank - 1)}],
                roadmap[30|60|90], skillGaps, citations, and local progress state.
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopyCardJson}
              className="inline-flex min-h-[38px] sm:min-h-[34px] items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 whitespace-nowrap shrink-0"
            >
              {copiedType === 'json' ? (
                <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{copiedType === 'json' ? 'Copied JSON' : 'Copy JSON'}</span>
            </button>
          </div>
          <pre className="max-h-72 overflow-auto rounded-lg bg-slate-950 p-4 font-mono-tabular text-xs leading-relaxed text-slate-300">
            {JSON.stringify(exportedCardPayload, null, 2)}
          </pre>
        </section>
      )}

      {/* Printable One-Page Career Card Sheet */}
      <article className="print-sheet rounded-2xl border border-slate-200 bg-white p-5 sm:p-10 lg:p-12 space-y-8">
        {/* Card Masthead */}
        <div className="flex flex-wrap items-start justify-between gap-6 border-b border-slate-200 pb-8">
          <div className="space-y-2.5 flex-1 min-w-[260px] max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span>{displayName}</span>
              <span aria-hidden="true">·</span>
              <span>Target: {transformedCard.targetRole}</span>
              <span aria-hidden="true">·</span>
              <span>{report.intakeSnapshot.targetLocation?.trim() || 'Global / Remote'}</span>
              <span aria-hidden="true">·</span>
              <span>
                Rank #{transformedCard.sourcePathRank} ({format})
              </span>
            </div>

            {isEditing ? (
              <div className="space-y-1">
                <label htmlFor="card-headline-input" className="sr-only">
                  Edit Career Card headline
                </label>
                <input
                  id="card-headline-input"
                  type="text"
                  value={displayHeadline}
                  onChange={(e) => updateHeadlineOverride(e.target.value)}
                  className="w-full rounded-lg border border-blue-300 bg-blue-50/40 px-3 py-2 font-display text-xl font-bold text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>
            ) : (
              <h2
                className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
                style={{ textWrap: 'balance' }}
              >
                {displayHeadline}
              </h2>
            )}
          </div>

          <div className="text-left sm:text-right shrink-0">
            <p className="text-xs font-medium text-slate-500">PRISM Path Fit</p>
            <p className="font-mono-tabular text-3xl font-bold text-blue-700">
              {transformedCard.matchScore}
              <span className="text-base font-medium text-slate-400">/100</span>
            </p>
            <p className="font-mono-tabular text-xs text-slate-500">
              {report.intakeSnapshot.weeklyHoursAvailable} hrs/wk ·{' '}
              {transformedCard.completedTaskCount}/{transformedCard.totalTaskCount} tasks done
            </p>
          </div>
        </div>

        {/* 3 Rewritten Resume / Impact Bullets */}
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h3 className="font-display text-base font-semibold text-slate-900">
              {format === 'linkedin'
                ? 'Spotlight Summary Bullets'
                : format === 'mentor-pitch'
                  ? 'Mentor Review Talking Points'
                  : 'Tailored Resume Bullets'}
            </h3>
            <button
              type="button"
              onClick={handleCopyBullets}
              className="no-print inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 hover:underline whitespace-nowrap shrink-0"
            >
              {copiedType === 'bullets' ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy bullets</span>
                </>
              )}
            </button>
          </div>

          <ul className="space-y-3 text-sm leading-relaxed text-slate-700">
            {displayBullets.map((bullet, idx) => (
              <li key={idx} className="flex items-start gap-3">
                <span className="font-mono-tabular mt-1 text-xs font-semibold text-blue-700 shrink-0">
                  0{idx + 1}.
                </span>
                {isEditing ? (
                  <textarea
                    rows={2}
                    aria-label={`Edit bullet ${idx + 1}`}
                    value={bullet}
                    onChange={(e) =>
                      updateBulletOverride(idx as 0 | 1 | 2, e.target.value)
                    }
                    className="w-full rounded-lg border border-blue-300 bg-blue-50/40 px-3 py-1.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                ) : (
                  <span>{bullet}</span>
                )}
              </li>
            ))}
          </ul>
        </section>

        {osState.acceptedResumeBullets.length > 0 && (
          <section className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 space-y-2">
            <p className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              Accepted Truthful ATS Upgrades (from JD Gap Studio)
            </p>
            <ul className="space-y-1.5 text-xs text-slate-800 list-disc pl-4">
              {osState.acceptedResumeBullets.map((b, i) => (
                <li key={i}>{b}</li>
              ))}
            </ul>
          </section>
        )}

        <hr className="border-slate-100" />

        {/* 90-Day Roadmap Summary */}
        <section className="space-y-5">
          <div className="space-y-1.5">
            <h3 className="font-display text-base font-semibold text-slate-900">
              90-Day Execution Summary
            </h3>
            <p className="text-sm leading-relaxed text-slate-600">
              {transformedCard.roadmapSummary}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 border-t border-slate-100 pt-5 sm:grid-cols-3">
            {transformedCard.phaseMilestones.map((m) => (
              <div key={m.day} className="space-y-1.5">
                <p className="font-mono-tabular text-xs font-semibold text-blue-700">
                  Day {m.day} · {m.phaseTitle}
                </p>
                <p className="text-sm font-medium leading-snug text-slate-900">
                  {m.deliverable}
                </p>
              </div>
            ))}
          </div>
        </section>

        <hr className="border-slate-100" />

        {/* Verified Skills & Grounded Market Signal Footer */}
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
          <section className="space-y-3">
            <div className="space-y-1.5">
              <h3 className="text-xs font-semibold tracking-wide text-emerald-700 flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Proven & Verified Skills ({osState.verifiedProofs.length})
              </h3>
              {osState.verifiedProofs.length > 0 ? (
                <ul className="space-y-1.5">
                  {osState.verifiedProofs.map((proof) => (
                    <li
                      key={proof.id}
                      className="rounded-lg border border-emerald-200 bg-emerald-50/50 px-3 py-1.5 text-xs"
                    >
                      <div className="flex items-center justify-between font-semibold text-emerald-950">
                        <span>{proof.skill} ({proof.score}/100)</span>
                        <span className="font-mono-tabular text-[10px] text-emerald-700">
                          {proof.verificationHash}
                        </span>
                      </div>
                      <p className="text-[11px] text-emerald-900/80">{proof.artifactTitle}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-slate-500">
                  No verified receipts yet—pass a Proof Studio sandbox or GitHub viva to add tamper-evident badges.
                </p>
              )}
            </div>

            <div className="space-y-1">
              <h3 className="text-xs font-semibold tracking-wide text-slate-500">
                Self-Reported & Active Baseline Skills ({transformedCard.topVerifiedSkills.length})
              </h3>
              <p className="text-xs leading-relaxed text-slate-700">
                {transformedCard.topVerifiedSkills.join(' · ')}
              </p>
            </div>
          </section>

          <section className="space-y-2">
            <h3 className="text-xs font-semibold tracking-wide text-slate-500">
              Market Mirror Grounding
            </h3>
            <p className="text-xs leading-relaxed text-slate-700">
              {transformedCard.demandSignal}
            </p>
            <p className="text-xs text-slate-500">
              {transformedCard.relevantCitations.length > 0
                ? `Sources: ${transformedCard.relevantCitations.map((c) => c.source).join(' · ')}`
                : 'Grounded with Google Search live market signals'}
            </p>
          </section>
        </div>
      </article>
    </div>
  );
};
