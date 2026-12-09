import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { CareerIntake } from '../types/career';

interface AnalysisLoadingStateProps {
  intake: CareerIntake;
  onCancel: () => void;
}

const LOADING_STAGES = [
  {
    step: '01',
    title: 'Benchmarking hiring & market demand signals',
    detail: 'Evaluating role demand, compensation ranges, and employer hiring criteria.',
  },
  {
    step: '02',
    title: 'Scoring career paths & skill-gap priorities',
    detail: 'Mapping your active skills against employer screening criteria.',
  },
  {
    step: '03',
    title: 'Calibrating your 30 / 60 / 90-day roadmap & Career Card',
    detail: 'Sizing tasks, deliverables, and courses to your weekly hour budget.',
  },
];

export const AnalysisLoadingState: React.FC<AnalysisLoadingStateProps> = ({
  intake,
  onCancel,
}) => {
  const [activeStageIndex, setActiveStageIndex] = useState(0);

  useEffect(() => {
    const t1 = window.setTimeout(() => setActiveStageIndex(1), 2200);
    const t2 = window.setTimeout(() => setActiveStageIndex(2), 5000);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 space-y-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium text-blue-700">
              Live Market Mirror Grounding in Progress
            </p>
            <h2
              className="font-display text-2xl font-bold text-slate-900 sm:text-3xl"
              style={{ textWrap: 'balance' }}
            >
              Building your market-backed CareerReport
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">
              Evaluating <span className="font-mono-tabular font-medium text-slate-800">{intake.currentSkills.length}</span>{' '}
              skills across <span className="font-mono-tabular font-medium text-slate-800">{intake.interests.length}</span>{' '}
              focus areas at <span className="font-mono-tabular font-medium text-slate-800">{intake.weeklyHoursAvailable}</span>{' '}
              hrs/week ({intake.targetLocation?.trim() || 'Global market'}).
            </p>
          </div>

          <button
            type="button"
            onClick={onCancel}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Cancel Request</span>
          </button>
        </div>

        {/* Progressive Grounding Stages */}
        <ol className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {LOADING_STAGES.map((stage, idx) => {
            const isActive = idx === activeStageIndex;
            const isComplete = idx < activeStageIndex;
            return (
              <li
                key={stage.step}
                className={`rounded-lg border p-4 transition-colors ${
                  isActive
                    ? 'border-blue-600 bg-blue-50/40'
                    : isComplete
                      ? 'border-slate-200 bg-slate-50/80'
                      : 'border-slate-200 bg-white opacity-70'
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono-tabular font-semibold text-blue-700">
                    Step {stage.step}
                  </span>
                  <span className="text-slate-500">
                    {isComplete ? 'Completed' : isActive ? 'Running' : 'Queued'}
                  </span>
                </div>
                <p className="mt-2 font-display text-sm font-semibold text-slate-900">
                  {stage.title}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {stage.detail}
                </p>
              </li>
            );
          })}
        </ol>

        {/* Geometry-Matched Skeleton Preview */}
        <div className="space-y-4 pt-2" aria-hidden="true">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {[1, 2, 3].map((slot) => (
              <div
                key={slot}
                className="h-28 animate-pulse rounded-xl border border-slate-100 bg-slate-100/70"
              />
            ))}
          </div>
          <div className="h-44 animate-pulse rounded-xl border border-slate-100 bg-slate-100/50" />
        </div>
      </div>
    </div>
  );
};
