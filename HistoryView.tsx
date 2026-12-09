import { useMemo, useState } from 'react';
import {
  Clock,
  Compass,
  Flame,
  History,
  Search,
  Sparkles,
  Swords,
  Timer,
  Trash2,
  Trophy,
} from 'lucide-react';
import type { HistoryCategory, LanguageCode, UserHistoryEntry, WorkspaceView } from '../types/career';
import { t } from '../utils/i18n';

interface HistoryViewProps {
  language: LanguageCode;
  entries: UserHistoryEntry[];
  onDeleteEntry: (id: string) => void;
  onClearCategory: (category: HistoryCategory | 'all') => void;
  onNavigate: (view: WorkspaceView) => void;
}

const CATEGORY_META: Record<
  HistoryCategory,
  { label: string; badgeClass: string; icon: typeof Search }
> = {
  search: { label: 'Search', badgeClass: 'bg-blue-50 text-blue-700 border-blue-200', icon: Search },
  'career-view': { label: 'Career Viewed', badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200', icon: Compass },
  battle: { label: 'Skill Battle', badgeClass: 'bg-amber-50 text-amber-800 border-amber-200', icon: Swords },
  quiz: { label: 'Skill Blitz', badgeClass: 'bg-purple-50 text-purple-700 border-purple-200', icon: Trophy },
  roast: { label: 'Resume Roast', badgeClass: 'bg-rose-50 text-rose-700 border-rose-200', icon: Flame },
  story: { label: 'Day Story', badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: Sparkles },
  focus: { label: 'Focus Sprint', badgeClass: 'bg-blue-50 text-blue-700 border-blue-200', icon: Timer },
  milestone: { label: 'Milestone', badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: Clock },
};

export function HistoryView({
  language,
  entries,
  onDeleteEntry,
  onClearCategory,
  onNavigate,
}: HistoryViewProps) {
  const [filter, setFilter] = useState<HistoryCategory | 'all'>('all');
  const [searchText, setSearchText] = useState('');

  const filtered = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return entries.filter((entry) => {
      if (filter !== 'all' && entry.category !== filter) return false;
      if (!q) return true;
      return `${entry.title} ${entry.detail} ${entry.category}`.toLowerCase().includes(q);
    });
  }, [entries, filter, searchText]);

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <section className="prism-hero-card rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
              <History className="h-3.5 w-3.5" aria-hidden="true" />
              {entries.length} Saved Record{entries.length === 1 ? '' : 's'} · Stored Locally
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              {t(language, 'history.title')}
            </h1>
            <p className="text-sm text-slate-600">{t(language, 'history.subtitle')}</p>
          </div>

          {entries.length > 0 && (
            <button
              type="button"
              onClick={() => onClearCategory(filter)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 shrink-0"
            >
              <Trash2 className="h-3.5 w-3.5" />
              {filter === 'all'
                ? t(language, 'history.clearAll')
                : `Delete All ${CATEGORY_META[filter].label}s`}
            </button>
          )}
        </div>

        {/* Search + Category Pills */}
        <div className="flex flex-col md:flex-row gap-3 pt-2 border-t border-slate-100">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Filter your activity records..."
              className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                filter === 'all'
                  ? 'prism-cta text-white'
                  : 'border border-slate-200 bg-slate-50 text-slate-700'
              }`}
            >
              All ({entries.length})
            </button>
            {(Object.keys(CATEGORY_META) as HistoryCategory[]).map((cat) => {
              const count = entries.filter((e) => e.category === cat).length;
              if (count === 0) return null;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilter(cat)}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                    filter === cat
                      ? 'prism-cta text-white'
                      : 'border border-slate-200 bg-slate-50 text-slate-700'
                  }`}
                >
                  {CATEGORY_META[cat].label} ({count})
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Activity Timeline List */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center space-y-3">
          <p className="font-display text-lg font-bold text-slate-900">No history records yet</p>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Explore careers in Career Universe, play a 60s Skill Blitz, roast a resume, or run a Skill Battle — everything you do is neatly logged here so you can revisit or delete records anytime.
          </p>
          <div className="flex flex-wrap justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('universe')}
              className="prism-cta rounded-xl px-4 py-2 text-xs font-bold text-white"
            >
              Explore Career Universe
            </button>
            <button
              type="button"
              onClick={() => onNavigate('arcade')}
              className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-800"
            >
              Open Fun Arcade
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((entry) => {
            const meta = CATEGORY_META[entry.category];
            const Icon = meta.icon;
            return (
              <div
                key={entry.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 flex items-center justify-between gap-4 hover:border-blue-300 transition-all"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${meta.badgeClass}`}
                      >
                        {meta.label}
                      </span>
                      <span className="font-mono-tabular text-[11px] text-slate-400">
                        {new Date(entry.timestamp).toLocaleString()}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-bold text-slate-900 truncate">{entry.title}</p>
                    <p className="text-xs text-slate-600">{entry.detail}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {entry.targetView && (
                    <button
                      type="button"
                      onClick={() => onNavigate(entry.targetView!)}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:border-blue-300"
                    >
                      Reopen
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onDeleteEntry(entry.id)}
                    aria-label={`Delete ${entry.title}`}
                    title="Delete this record"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
