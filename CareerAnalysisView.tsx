import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Check,
  CheckSquare,
  Compass,
  GitBranch,
  RefreshCw,
  Route,
  Square,
  TrendingUp,
  X,
} from 'lucide-react';
import type {
  CareerProgressState,
  CareerReport,
  RerouteProposal,
  SkillPriority,
  WorkspaceView,
} from '../types/career';
import { buildDeterministicReroute } from '../utils/workspaceEngine';

interface CareerAnalysisViewProps {
  report: CareerReport;
  progress: CareerProgressState;
  pendingReroute: RerouteProposal | null;
  onToggleTask: (taskId: string) => void;
  onToggleTaskMissed: (taskId: string) => void;
  onToggleSkillBridged: (skill: string) => void;
  onProposeReroute: (proposal: RerouteProposal | null) => void;
  onApproveReroute: (proposal: RerouteProposal) => void;
  onEditIntake: () => void;
  onNavigateView: (view: WorkspaceView) => void;
}

const PRIORITY_FILTER_OPTIONS: { id: 'all' | SkillPriority; label: string }[] = [
  { id: 'all', label: 'All Gaps' },
  { id: 'critical', label: 'Critical' },
  { id: 'high', label: 'High' },
  { id: 'moderate', label: 'Moderate' },
];

const HORIZON_OPTIONS: { day: 30 | 60 | 90; label: string; subtitle: string }[] = [
  { day: 30, label: 'Day 1–30', subtitle: 'Foundation' },
  { day: 60, label: 'Day 31–60', subtitle: 'Build & Depth' },
  { day: 90, label: 'Day 61–90', subtitle: 'Proof & Launch' },
];

export const CareerAnalysisView: React.FC<CareerAnalysisViewProps> = ({
  report,
  progress,
  pendingReroute,
  onToggleTask,
  onToggleTaskMissed,
  onToggleSkillBridged,
  onProposeReroute,
  onApproveReroute,
  onEditIntake,
  onNavigateView,
}) => {
  const missedTaskIds = progress.missedTaskIds ?? [];
  const [selectedPathRank, setSelectedPathRank] = useState<number>(
    report.careerPaths[0]?.rank ?? 1
  );
  const [priorityFilter, setPriorityFilter] = useState<'all' | SkillPriority>('all');
  const [activeHorizon, setActiveHorizon] = useState<30 | 60 | 90 | 'all'>(30);

  const selectedPath = useMemo(() => {
    return (
      report.careerPaths.find((p) => p.rank === selectedPathRank) ??
      report.careerPaths[0]
    );
  }, [report.careerPaths, selectedPathRank]);

  const normalizedUserSkills = useMemo(
    () =>
      new Set(
        report.intakeSnapshot.currentSkills.map((s) => s.trim().toLowerCase())
      ),
    [report.intakeSnapshot.currentSkills]
  );

  const allRoadmapTasks = useMemo(() => {
    return [
      ...(report.roadmap[30]?.tasks ?? []),
      ...(report.roadmap[60]?.tasks ?? []),
      ...(report.roadmap[90]?.tasks ?? []),
    ];
  }, [report.roadmap]);

  const completedTaskCount = useMemo(() => {
    const validIds = new Set(allRoadmapTasks.map((t) => t.id));
    return progress.completedTaskIds.filter((id) => validIds.has(id)).length;
  }, [allRoadmapTasks, progress.completedTaskIds]);

  const totalTaskCount = allRoadmapTasks.length;
  const executionPercent =
    totalTaskCount > 0 ? Math.round((completedTaskCount / totalTaskCount) * 100) : 0;

  const filteredGaps = useMemo(() => {
    if (priorityFilter === 'all') return report.skillGaps;
    return report.skillGaps.filter((g) => g.priority === priorityFilter);
  }, [report.skillGaps, priorityFilter]);

  const totalGapHours = useMemo(
    () => report.skillGaps.reduce((acc, g) => acc + (g.estimatedHoursToBridge || 0), 0),
    [report.skillGaps]
  );

  const remainingGapHours = useMemo(() => {
    const bridged = new Set(progress.bridgedSkills.map((s) => s.toLowerCase()));
    return report.skillGaps
      .filter((g) => !bridged.has(g.skill.toLowerCase()))
      .reduce((acc, g) => acc + (g.estimatedHoursToBridge || 0), 0);
  }, [report.skillGaps, progress.bridgedSkills]);

  // SVG Radial Score Ring Geometry
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const clampedScore = Math.max(0, Math.min(100, report.matchScore));
  const scoreOffset = circumference - (clampedScore / 100) * circumference;

  const visibleHorizons: (30 | 60 | 90)[] =
    activeHorizon === 'all' ? [30, 60, 90] : [activeHorizon];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 space-y-12">
      {/* Executive Header Split */}
      <section className="grid grid-cols-1 gap-8 border-b border-slate-200 pb-10 lg:grid-cols-12 lg:items-stretch">
        <div className="flex flex-col justify-between space-y-6 lg:col-span-8">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span>CareerReport</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">
                {new Date(report.generatedAt).toLocaleDateString()}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {report.intakeSnapshot.targetLocation?.trim() || 'Global Market'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">
                {report.intakeSnapshot.weeklyHoursAvailable} hrs/wk
              </span>
            </div>

            <h1
              className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              {selectedPath ? `Top Alignment: ${selectedPath.title}` : 'Your Grounded Career Analysis'}
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-slate-600">
              {report.matchRationale}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigateView('career-card')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700 whitespace-nowrap shrink-0"
            >
              <span>Open Shareable Career Card</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigateView('skill-graph')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-800 transition-colors hover:bg-blue-100 whitespace-nowrap shrink-0"
            >
              <GitBranch className="h-4 w-4" aria-hidden="true" />
              <span>Skill Graph & Pivot Map</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateView('market-mirror')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <span>Inspect {report.citations.length} Market Citations</span>
            </button>
            <button
              type="button"
              onClick={onEditIntake}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Edit Intake</span>
            </button>
          </div>
        </div>

        {/* Right Score & Execution Panel */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 lg:col-span-4">
          <div className="flex items-center gap-5">
            <div className="relative flex h-28 w-28 shrink-0 items-center justify-center">
              <svg className="h-28 w-28 -rotate-90" viewBox="0 0 104 104" aria-hidden="true">
                <circle
                  cx="52"
                  cy="52"
                  r={radius}
                  fill="none"
                  stroke="#e2e8f0"
                  strokeWidth="8"
                />
                <circle
                  cx="52"
                  cy="52"
                  r={radius}
                  fill="none"
                  stroke="#2563eb"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={scoreOffset}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-mono-tabular text-2xl font-bold text-slate-900">
                  {clampedScore}
                </span>
                <span className="text-[11px] font-medium text-slate-500">/ 100</span>
              </div>
            </div>

            <div className="space-y-1">
              <p className="text-xs font-medium text-slate-500">
                Career Match Score
              </p>
              <p className="font-display text-lg font-semibold text-slate-900">
                {clampedScore >= 75
                  ? 'Strong Baseline Fit'
                  : clampedScore >= 55
                    ? 'Solid Pivot Readiness'
                    : 'Foundational Build'}
              </p>
              <p className="text-xs text-slate-600">
                Based on {report.intakeSnapshot.currentSkills.length} active skills
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-2 border-t border-slate-100 pt-4">
            <div className="flex items-baseline justify-between text-xs">
              <span className="font-medium text-slate-700">90-Day Sprint Progress</span>
              <span className="font-mono-tabular font-semibold text-slate-900">
                {completedTaskCount}/{totalTaskCount} tasks ({executionPercent}%)
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-blue-600 transition-transform duration-200 origin-left"
                style={{ transform: `scaleX(${executionPercent / 100})` }}
              />
            </div>
            <p className="font-mono-tabular text-xs text-slate-500">
              {progress.bridgedSkills.length} of {report.skillGaps.length} skill gaps marked bridged
            </p>
          </div>
        </div>
      </section>

      {/* Section 1: Ranked Career Paths Selector + Deep Dive */}
      <section aria-labelledby="paths-heading" className="space-y-6">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <div>
            <h2
              id="paths-heading"
              className="font-display text-2xl font-bold text-slate-900"
            >
              01. Ranked Career Paths
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Select a path below to inspect its skill alignment, hiring signal, and first 7-day move.
            </p>
          </div>
          <span className="font-mono-tabular text-xs text-slate-500">
            {report.careerPaths.length} paths evaluated
          </span>
        </div>

        {report.careerPaths.length > 0 ? (
          <>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {report.careerPaths.map((path) => {
                const isSelected = selectedPath?.rank === path.rank;
                return (
                  <button
                    key={path.rank}
                    type="button"
                    onClick={() => setSelectedPathRank(path.rank)}
                    aria-pressed={isSelected}
                    className={`flex min-h-[120px] flex-col justify-between rounded-xl border p-5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                      isSelected
                        ? 'border-blue-600 bg-white ring-1 ring-blue-600'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70'
                    }`}
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-baseline justify-between gap-3 text-xs text-slate-500">
                        <span className="font-mono-tabular">
                          Rank #{path.rank} · {path.roleCategory}
                        </span>
                        <span className="font-mono-tabular font-semibold text-slate-900">
                          {path.fitScore}% fit
                        </span>
                      </div>
                      <h3 className="font-display text-lg font-bold text-slate-900">
                        {path.title}
                      </h3>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs">
                      <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                        <TrendingUp className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
                        Demand: {path.demandTrend}
                      </span>
                      {path.typicalCompensationRange && (
                        <span className="font-mono-tabular text-slate-500 truncate max-w-[160px]">
                          {path.typicalCompensationRange}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {selectedPath && (
              <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-8">
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                  <div className="space-y-6 lg:col-span-7">
                    <div>
                      <p className="text-xs font-medium text-slate-500">
                        Selected Path Deep Dive · Rank #{selectedPath.rank}
                      </p>
                      <h3 className="mt-1 font-display text-xl font-bold text-slate-900">
                        {selectedPath.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-slate-700">
                        {selectedPath.whyItFits}
                      </p>
                    </div>

                    <div className="border-t border-slate-100 pt-5">
                      <h4 className="text-xs font-semibold tracking-wide text-slate-500">
                        Core Skills Required vs. Your Current Baseline
                      </h4>
                      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
                        {selectedPath.coreSkillsRequired.map((skill) => {
                          const hasSkill = normalizedUserSkills.has(
                            skill.trim().toLowerCase()
                          );
                          return (
                            <span
                              key={skill}
                              className={`inline-flex items-center gap-1.5 ${
                                hasSkill
                                  ? 'font-medium text-emerald-800'
                                  : 'text-slate-700'
                              }`}
                            >
                              {hasSkill ? (
                                <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                              ) : (
                                <span className="text-slate-400" aria-hidden="true">○</span>
                              )}
                              <span>{skill}</span>
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col justify-between space-y-6 border-t border-slate-100 pt-6 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                        <Compass className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
                        <span>Live Market Demand Signal</span>
                      </div>
                      <p className="text-sm leading-relaxed text-slate-700">
                        {selectedPath.marketDemandSignal}
                      </p>
                      {selectedPath.typicalCompensationRange && (
                        <p className="font-mono-tabular text-xs text-slate-500">
                          Typical band: {selectedPath.typicalCompensationRange}
                        </p>
                      )}
                    </div>

                    <div className="border-t border-slate-100 pt-5 space-y-1.5">
                      <p className="text-xs font-semibold text-slate-500">
                        Immediate 7-Day Proof-of-Work Milestone
                      </p>
                      <p className="text-sm font-medium leading-relaxed text-slate-900">
                        {selectedPath.firstMilestone}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
            No career paths were returned for this profile. Edit your intake to broaden your skills or interests.
          </div>
        )}
      </section>

      {/* Section 2: Skill-Gap Matrix */}
      <section aria-labelledby="gaps-heading" className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2
              id="gaps-heading"
              className="font-display text-2xl font-bold text-slate-900"
            >
              02. Skill-Gap Matrix
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Check off skills as you close them. Progress saves automatically in your browser.
            </p>
          </div>

          <div
            role="group"
            aria-label="Filter skill gaps by priority"
            className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1"
          >
            {PRIORITY_FILTER_OPTIONS.map((opt) => {
              const active = priorityFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setPriorityFilter(opt.id)}
                  className={`min-h-[38px] sm:min-h-[34px] rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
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

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          {/* Mobile List View (< md) */}
          <ul className="divide-y divide-slate-100 md:hidden">
            {filteredGaps.map((gap) => {
              const isBridged = progress.bridgedSkills.some(
                (s) => s.toLowerCase() === gap.skill.toLowerCase()
              );
              return (
                <li
                  key={gap.skill}
                  className={`p-4 space-y-2 ${isBridged ? 'bg-slate-50/70' : ''}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => onToggleSkillBridged(gap.skill)}
                      aria-label={`Mark ${gap.skill} as ${isBridged ? 'unbridged' : 'bridged'}`}
                      className="flex min-h-[44px] flex-1 items-start gap-2.5 text-left"
                    >
                      <span className="mt-0.5 shrink-0 text-slate-600">
                        {isBridged ? (
                          <CheckSquare className="h-4 w-4 text-blue-600" aria-hidden="true" />
                        ) : (
                          <Square className="h-4 w-4" aria-hidden="true" />
                        )}
                      </span>
                      <span className="space-y-0.5">
                        <span
                          className={`block text-sm font-semibold ${
                            isBridged ? 'line-through text-slate-500' : 'text-slate-900'
                          }`}
                        >
                          {gap.skill}
                        </span>
                        <span className="block text-xs text-slate-500">
                          {gap.category} · {gap.currentLevel} → {gap.targetLevel}
                        </span>
                      </span>
                    </button>

                    <div className="text-right text-xs shrink-0">
                      <p
                        className={`font-medium ${
                          gap.priority === 'critical'
                            ? 'text-red-700'
                            : gap.priority === 'high'
                              ? 'text-amber-700'
                              : 'text-slate-600'
                        }`}
                      >
                        {gap.priority.charAt(0).toUpperCase() + gap.priority.slice(1)}
                      </p>
                      <p className="font-mono-tabular text-slate-500">
                        {gap.estimatedHoursToBridge}h
                      </p>
                    </div>
                  </div>
                  <p className="pl-6.5 text-xs leading-relaxed text-slate-600">
                    {gap.reason}
                  </p>
                </li>
              );
            })}
            {filteredGaps.length === 0 && (
              <li className="px-6 py-8 text-center text-sm text-slate-500">
                No skill gaps match the selected priority filter.
              </li>
            )}
          </ul>

          {/* Desktop Table View (>= md) */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                  <th className="py-3.5 pl-5 pr-3 w-12">Done</th>
                  <th className="px-4 py-3.5">Skill & Category</th>
                  <th className="px-4 py-3.5">Progression</th>
                  <th className="px-4 py-3.5">Priority</th>
                  <th className="px-4 py-3.5 text-right">Est. Hours</th>
                  <th className="py-3.5 pl-4 pr-5">Why Employers Screen for It</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredGaps.map((gap) => {
                  const isBridged = progress.bridgedSkills.some(
                    (s) => s.toLowerCase() === gap.skill.toLowerCase()
                  );
                  return (
                    <tr
                      key={gap.skill}
                      className={`transition-colors hover:bg-slate-50/60 ${
                        isBridged ? 'bg-slate-50/50 text-slate-400' : ''
                      }`}
                    >
                      <td className="py-3.5 pl-5 pr-3 align-top">
                        <button
                          type="button"
                          onClick={() => onToggleSkillBridged(gap.skill)}
                          aria-label={`Mark ${gap.skill} as ${isBridged ? 'unbridged' : 'bridged'}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-600 transition-colors hover:bg-slate-100 hover:text-blue-600"
                        >
                          {isBridged ? (
                            <CheckSquare className="h-4 w-4 text-blue-600" aria-hidden="true" />
                          ) : (
                            <Square className="h-4 w-4" aria-hidden="true" />
                          )}
                        </button>
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <p
                          className={`font-semibold ${
                            isBridged ? 'line-through text-slate-500' : 'text-slate-900'
                          }`}
                        >
                          {gap.skill}
                        </p>
                        <p className="text-xs text-slate-500">{gap.category}</p>
                      </td>
                      <td className="px-4 py-3.5 align-top font-mono-tabular text-xs text-slate-600 whitespace-nowrap">
                        {gap.currentLevel} → {gap.targetLevel}
                      </td>
                      <td className="px-4 py-3.5 align-top text-xs font-medium whitespace-nowrap">
                        <span
                          className={
                            gap.priority === 'critical'
                              ? 'text-red-700'
                              : gap.priority === 'high'
                                ? 'text-amber-700'
                                : 'text-slate-600'
                          }
                        >
                          {gap.priority.charAt(0).toUpperCase() + gap.priority.slice(1)}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 align-top text-right font-mono-tabular text-xs text-slate-700 whitespace-nowrap">
                        {gap.estimatedHoursToBridge}h
                      </td>
                      <td className="py-3.5 pl-4 pr-5 align-top text-xs leading-relaxed text-slate-600 max-w-md">
                        {gap.reason}
                      </td>
                    </tr>
                  );
                })}
                {filteredGaps.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-6 py-8 text-center text-sm text-slate-500"
                    >
                      No skill gaps match the selected priority filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 bg-slate-50/70 px-5 py-3 text-xs text-slate-600">
            <span>
              Total estimated bridge effort:{' '}
              <strong className="font-mono-tabular text-slate-900">{totalGapHours}h</strong>
            </span>
            <span>
              Remaining after checked skills:{' '}
              <strong className="font-mono-tabular text-blue-700">{remainingGapHours}h</strong>
            </span>
          </div>
        </div>
      </section>

      {/* Section 3: 30 / 60 / 90-Day Execution Roadmap */}
      <section aria-labelledby="roadmap-heading" className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2
              id="roadmap-heading"
              className="font-display text-2xl font-bold text-slate-900"
            >
              03. Adaptive 30 / 60 / 90-Day GPS Roadmap
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Paced to {report.intakeSnapshot.weeklyHoursAvailable} hours/week. Mark any slipped task as Missed to recalculate your route with before/after approval.
            </p>
          </div>

          <div
            role="group"
            aria-label="Roadmap time horizon"
            className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1"
          >
            {HORIZON_OPTIONS.map((opt) => {
              const active = activeHorizon === opt.day;
              return (
                <button
                  key={opt.day}
                  type="button"
                  onClick={() => setActiveHorizon(opt.day)}
                  className={`min-h-[38px] sm:min-h-[34px] rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label} · {opt.subtitle}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setActiveHorizon('all')}
              className={`min-h-[38px] sm:min-h-[34px] rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                activeHorizon === 'all'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All 90 Days
            </button>
          </div>
        </div>

        {/* Adaptive GPS Reroute Banner & Before/After Diff Approval */}
        {missedTaskIds.length > 0 && !pendingReroute && (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-amber-200 bg-amber-50 px-5 py-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" aria-hidden="true" />
              <div>
                <p className="text-sm font-bold text-amber-950">
                  {missedTaskIds.length} milestone{missedTaskIds.length === 1 ? '' : 's'} marked Missed
                </p>
                <p className="text-xs text-amber-800 mt-0.5">
                  PRISM Planner can recalculate future dates around your {report.intakeSnapshot.weeklyHoursAvailable} hr/week pace without dropping deliverables.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                onProposeReroute(
                  buildDeterministicReroute(
                    report.roadmap,
                    missedTaskIds,
                    report.intakeSnapshot.weeklyHoursAvailable
                  )
                )
              }
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-700"
            >
              <Route className="h-4 w-4" aria-hidden="true" />
              Recalculate GPS Route ({missedTaskIds.length} slipped)
            </button>
          </div>
        )}

        {pendingReroute && (
          <div className="rounded-2xl border-2 border-blue-200 bg-blue-50/40 p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-100 px-2.5 py-0.5 text-[11px] font-bold text-blue-800">
                  <RefreshCw className="h-3 w-3" aria-hidden="true" />
                  Proposed GPS Reroute — Awaiting Your Approval
                </span>
                <p className="mt-2 text-sm text-slate-800">{pendingReroute.rationale}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onApproveReroute(pendingReroute)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  Approve New Route
                </button>
                <button
                  type="button"
                  onClick={() => onProposeReroute(null)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  Keep Current Route
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {pendingReroute.changes.map((c) => (
                <div
                  key={c.taskId}
                  className="rounded-xl border border-blue-200 bg-white p-3.5 text-xs space-y-1.5"
                >
                  <p className="font-semibold text-slate-900">{c.taskTitle}</p>
                  <div className="flex flex-wrap items-center gap-2 font-mono-tabular text-[11px]">
                    <span className="rounded bg-rose-50 px-2 py-0.5 text-rose-700 line-through">
                      Day {c.fromPhase} · {c.oldDueDate}
                    </span>
                    <span className="text-slate-400">→</span>
                    <span className="rounded bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700">
                      Day {c.toPhase} · {c.newDueDate} ({c.adjustedHours}h)
                    </span>
                  </div>
                  <p className="text-slate-600">{c.note}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-6">
          {visibleHorizons.map((day) => {
            const phase = report.roadmap[day];
            if (!phase) return null;
            const phaseCompleted = phase.tasks.filter((t) =>
              progress.completedTaskIds.includes(t.id)
            ).length;

            return (
              <div
                key={day}
                className="rounded-xl border border-slate-200 bg-white p-5 sm:p-8"
              >
                {/* Phase Header */}
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
                  <div className="space-y-1.5 max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono-tabular font-semibold text-blue-700">
                        Day {phase.dayHorizon}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">
                        {phase.weeklyFocusHours} hrs/week
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">
                        {phaseCompleted}/{phase.tasks.length} tasks done
                      </span>
                    </div>
                    <h3 className="font-display text-xl font-bold text-slate-900">
                      {phase.phaseTitle}
                    </h3>
                    <p className="text-sm leading-relaxed text-slate-600">
                      {phase.objective}
                    </p>
                  </div>

                  <div className="text-left sm:text-right">
                    <p className="text-xs font-medium text-slate-500">
                      Phase Milestone Deliverable
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-slate-900 max-w-xs">
                      {phase.milestoneDeliverable}
                    </p>
                  </div>
                </div>

                {/* Phase Tasks + Courses Grid */}
                <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
                  {/* Tasks Checklist */}
                  <div className="space-y-3 lg:col-span-7">
                    <h4 className="text-xs font-semibold tracking-wide text-slate-500">
                      Actionable Sprint Tasks
                    </h4>
                    {phase.tasks.length > 0 ? (
                      <ul className="divide-y divide-slate-100">
                        {phase.tasks.map((task) => {
                          const checked = progress.completedTaskIds.includes(task.id);
                          const missed = !checked && missedTaskIds.includes(task.id);
                          return (
                            <li key={task.id} className="py-3.5 first:pt-0 last:pb-0">
                              <div className="flex items-start gap-3">
                                <button
                                  type="button"
                                  onClick={() => onToggleTask(task.id)}
                                  aria-label={`Toggle task ${task.title}`}
                                  className="inline-flex h-10 w-10 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-100 hover:text-blue-600"
                                >
                                  {checked ? (
                                    <CheckSquare
                                      className="h-4 w-4 text-blue-600"
                                      aria-hidden="true"
                                    />
                                  ) : (
                                    <Square className="h-4 w-4" aria-hidden="true" />
                                  )}
                                </button>
                                <div className="flex-1 space-y-1">
                                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                                    <div className="flex flex-wrap items-center gap-2">
                                      <span
                                        className={`text-sm font-semibold ${
                                          checked
                                            ? 'line-through text-slate-400'
                                            : missed
                                              ? 'text-rose-700'
                                              : 'text-slate-900'
                                        }`}
                                      >
                                        {task.title}
                                      </span>
                                      {task.source === 'jd-sprint' && (
                                        <span className="rounded bg-indigo-50 border border-indigo-200 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700">
                                          JD Sprint
                                        </span>
                                      )}
                                      {task.source === 'reroute' && (
                                        <span className="rounded bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                                          GPS Rerouted
                                        </span>
                                      )}
                                    </div>
                                    <div className="flex items-center gap-2">
                                      {task.dueDate && (
                                        <span className="font-mono-tabular text-[11px] text-slate-500">
                                          Due {task.dueDate}
                                        </span>
                                      )}
                                      <span className="font-mono-tabular text-xs text-slate-500">
                                        {task.estimatedHours}h
                                      </span>
                                      {!checked && (
                                        <button
                                          type="button"
                                          onClick={() => onToggleTaskMissed(task.id)}
                                          className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                                            missed
                                              ? 'border-rose-300 bg-rose-50 text-rose-700'
                                              : 'border-slate-200 bg-white text-slate-500 hover:border-amber-300 hover:text-amber-700'
                                          }`}
                                        >
                                          {missed ? 'Missed' : 'Mark Missed'}
                                        </button>
                                      )}
                                    </div>
                                  </div>
                                  <p className="text-xs leading-relaxed text-slate-600">
                                    {task.description}
                                  </p>
                                  <p className="text-xs text-slate-500">
                                    <span className="font-medium text-slate-700">
                                      Deliverable:{' '}
                                    </span>
                                    {task.deliverable}
                                  </p>
                                </div>
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    ) : (
                      <p className="text-xs text-slate-500">
                        No sprint tasks listed for this phase.
                      </p>
                    )}
                  </div>

                  {/* Recommended Courses & Certs */}
                  <div className="space-y-3 border-t border-slate-100 pt-5 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                      <BookOpen className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
                      <span>Recommended Courses & Certifications</span>
                    </div>
                    {phase.recommendedResources.length > 0 ? (
                      <ul className="divide-y divide-slate-100">
                        {phase.recommendedResources.map((res, idx) => (
                          <li
                            key={`${res.title}-${idx}`}
                            className="py-3 first:pt-0 last:pb-0 space-y-1"
                          >
                            <div className="flex items-baseline justify-between gap-2">
                              {res.url && res.url.startsWith('http') ? (
                                <a
                                  href={res.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-sm font-semibold text-blue-700 hover:underline"
                                >
                                  <span>{res.title}</span>
                                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                </a>
                              ) : (
                                <span className="text-sm font-semibold text-slate-900">
                                  {res.title}
                                </span>
                              )}
                            </div>
                            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                              <span>{res.provider}</span>
                              <span aria-hidden="true">·</span>
                              <span>{res.type}</span>
                              {typeof res.estimatedHours === 'number' && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="font-mono-tabular">
                                    {res.estimatedHours}h
                                  </span>
                                </>
                              )}
                              {typeof res.isFree === 'boolean' && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span>{res.isFree ? 'Free / Audit' : 'Paid'}</span>
                                </>
                              )}
                            </div>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-xs text-slate-500">
                        No courses recommended for this phase.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
