import { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  Compass,
  Flame,
  GraduationCap,
  Lightbulb,
  Search,
  Sparkles,
  Swords,
  TrendingUp,
  X,
} from 'lucide-react';
import {
  ALL_SECTORS,
  ALL_SUBJECTS,
  CAREER_UNIVERSE,
  searchCareerUniverse,
  type CareerUniverseEntry,
} from '../data/careerUniverse';
import type { LanguageCode } from '../types/career';
import { t } from '../utils/i18n';

interface CareerUniverseViewProps {
  language: LanguageCode;
  onLogHistory: (category: 'search' | 'career-view', title: string, detail: string) => void;
  onOpenStoryForCareer: (careerTitle: string) => void;
  onSendToBattle: (careerId: string) => void;
}

export function CareerUniverseView({
  language,
  onLogHistory,
  onOpenStoryForCareer,
  onSendToBattle,
}: CareerUniverseViewProps) {
  const [query, setQuery] = useState('');
  const [selectedSector, setSelectedSector] = useState<string>('All Sectors');
  const [selectedSubject, setSelectedSubject] = useState<string>('All Subjects');
  const [activeCareer, setActiveCareer] = useState<CareerUniverseEntry | null>(null);

  const filtered = useMemo(
    () =>
      searchCareerUniverse({
        query,
        sector: selectedSector,
        subject: selectedSubject,
      }),
    [query, selectedSector, selectedSubject]
  );

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onLogHistory(
        'search',
        `Searched Universe: "${query.trim()}"`,
        `${filtered.length} matching career(s) across ${selectedSector} / ${selectedSubject}`
      );
    }
  };

  const handleSelectCareer = (career: CareerUniverseEntry) => {
    setActiveCareer(career);
    onLogHistory(
      'career-view',
      `Explored ${career.title}`,
      `${career.sector} · Subjects: ${career.subjects.join(', ')} · Entry ${career.salaryEntry}`
    );
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Header Banner */}
      <section className="prism-hero-card rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              {CAREER_UNIVERSE.length} Careers · {ALL_SECTORS.length - 1} Sectors · {ALL_SUBJECTS.length} Subjects
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              {t(language, 'universe.title')}
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              {t(language, 'universe.subtitle')}
            </p>
          </div>

          <form onSubmit={handleSearchSubmit} className="w-full lg:w-[380px] flex gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t(language, 'universe.searchPlaceholder')}
                className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 py-2.5 text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="prism-cta rounded-xl px-4 py-2 text-xs font-bold text-white shrink-0"
            >
              Search
            </button>
          </form>
        </div>

        {/* Subject Pill Filter */}
        <div className="space-y-2 pt-2 border-t border-slate-100">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <BookOpen className="h-3.5 w-3.5 text-blue-600" />
              Filter by School / College Subject
            </span>
            {(selectedSubject !== 'All Subjects' || selectedSector !== 'All Sectors' || query) && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setSelectedSector('All Sectors');
                  setSelectedSubject('All Subjects');
                }}
                className="text-blue-600 hover:underline normal-case font-semibold"
              >
                Reset filters
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {['All Subjects', ...ALL_SUBJECTS].map((subj) => {
              const active = selectedSubject === subj;
              return (
                <button
                  key={subj}
                  type="button"
                  onClick={() => {
                    setSelectedSubject(subj);
                    if (subj !== 'All Subjects') {
                      onLogHistory('search', `Filtered by Subject: ${subj}`, 'Career Universe Subject Explorer');
                    }
                  }}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition-all ${
                    active
                      ? 'prism-cta text-white'
                      : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-300'
                  }`}
                >
                  {subj}
                </button>
              );
            })}
          </div>
        </div>

        {/* Sector Filter */}
        <div className="space-y-1.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Filter by Industry Domain / Sector
          </p>
          <div className="flex flex-wrap gap-1.5">
            {ALL_SECTORS.map((sec) => {
              const active = selectedSector === sec;
              return (
                <button
                  key={sec}
                  type="button"
                  onClick={() => setSelectedSector(sec)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-all ${
                    active
                      ? 'bg-blue-600 text-white'
                      : 'border border-slate-200 bg-white text-slate-600 hover:border-blue-300'
                  }`}
                >
                  {sec}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center space-y-2">
          <p className="font-display text-lg font-bold text-slate-900">
            No careers matched that exact filter combination
          </p>
          <p className="text-xs text-slate-500">
            Try clearing either the Sector or Subject filter to browse all {CAREER_UNIVERSE.length} careers.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((career) => (
            <div
              key={career.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-4 hover:border-blue-300 hover:-translate-y-0.5 transition-all"
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[10px] font-bold text-blue-700">
                    {career.sector}
                  </span>
                  <span className="font-mono-tabular text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full px-2 py-0.5">
                    Demand {career.demandScore}%
                  </span>
                </div>

                <div>
                  <h2 className="font-display text-base font-bold text-slate-900">
                    {career.title}
                  </h2>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">{career.tagline}</p>
                </div>

                <div className="flex flex-wrap gap-1">
                  {career.subjects.map((s) => (
                    <span
                      key={s}
                      className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700"
                    >
                      {s}
                    </span>
                  ))}
                </div>

                <div className="rounded-xl bg-slate-50 border border-slate-100 p-2.5 text-[11px] space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Entry → Senior:</span>
                    <span className="font-semibold text-slate-900">{career.salaryEntry.split(' ')[0]} → {career.salarySenior.split(' ')[0]}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Difficulty:</span>
                    <span className="font-mono-tabular font-bold text-slate-800">{career.difficulty}/10</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Top Course:</span>
                    <span className="font-medium text-blue-700 truncate max-w-[165px]">
                      {career.courses[0]?.name}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleSelectCareer(career)}
                  className="prism-cta flex-1 rounded-xl px-3 py-2 text-xs font-bold text-white"
                >
                  Courses &amp; Full Guide
                </button>
                <button
                  type="button"
                  onClick={() => onSendToBattle(career.id)}
                  title="Compare in Skill Battle"
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-semibold text-slate-700 hover:border-blue-300"
                >
                  <Swords className="h-3.5 w-3.5" />
                  Battle
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Rich Deep-Dive Career Detail Modal */}
      {activeCareer && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeCareer.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={() => setActiveCareer(null)}
        >
          <div
            className="prism-theme-popover w-full max-w-3xl max-h-[88vh] overflow-y-auto rounded-2xl border p-5 sm:p-6 shadow-2xl space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-200/70 pb-4">
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-blue-700">
                  {activeCareer.sector}
                </span>
                <h2 className="font-display text-2xl font-bold">{activeCareer.title}</h2>
                <p className="text-xs text-slate-600">{activeCareer.tagline}</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveCareer(null)}
                aria-label="Close career guide"
                className="rounded-xl border border-slate-200 p-2 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Key Metrics Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <p className="text-[10px] font-bold uppercase text-slate-500">Entry Pay</p>
                <p className="mt-1 text-xs font-bold text-slate-900">{activeCareer.salaryEntry}</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <p className="text-[10px] font-bold uppercase text-slate-500">Senior Pay</p>
                <p className="mt-1 text-xs font-bold text-emerald-700">{activeCareer.salarySenior}</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <p className="text-[10px] font-bold uppercase text-slate-500">Difficulty</p>
                <p className="mt-1 text-xs font-bold text-slate-900">{activeCareer.difficulty} / 10</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <p className="text-[10px] font-bold uppercase text-slate-500">Study Path</p>
                <p className="mt-1 text-xs font-bold text-slate-900">{activeCareer.studyYears}</p>
              </div>
            </div>

            {/* Subjects, Degrees & Exams */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
                <p className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900">
                  <GraduationCap className="h-4 w-4 text-blue-600" />
                  Related Subjects &amp; Degrees
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {activeCareer.subjects.map((s) => (
                    <span key={s} className="rounded-full bg-blue-50 border border-blue-200 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
                      {s}
                    </span>
                  ))}
                </div>
                <ul className="list-disc pl-4 text-xs text-slate-700 space-y-1 pt-1">
                  {activeCareer.degrees.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
                <p className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900">
                  <Award className="h-4 w-4 text-blue-600" />
                  Entrance Exams &amp; Core Skills
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {activeCareer.entranceExams.map((ex) => (
                    <span key={ex} className="rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                      {ex}
                    </span>
                  ))}
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {activeCareer.coreSkills.map((sk) => (
                    <span key={sk} className="rounded-md bg-white border border-slate-200 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                      {sk}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Suggested Courses & Certifications */}
            <div className="space-y-2">
              <p className="inline-flex items-center gap-1.5 font-display text-sm font-bold text-slate-900">
                <Sparkles className="h-4 w-4 text-blue-600" />
                Suggested Courses &amp; Certifications to Start Now
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {activeCareer.courses.map((course) => (
                  <div key={course.name} className="rounded-xl border border-slate-200 bg-white p-3 space-y-1">
                    <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-bold text-blue-700">
                      {course.level} · {course.duration}
                    </span>
                    <p className="text-xs font-bold text-slate-900">{course.name}</p>
                    <p className="text-[11px] text-slate-500">{course.provider}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Pros, Challenges & Mentor Advice */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 space-y-1.5">
                <p className="text-xs font-bold text-emerald-800">Why People Love This Career</p>
                <ul className="list-disc pl-4 text-xs text-slate-700 space-y-1">
                  {activeCareer.pros.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 space-y-1.5">
                <p className="text-xs font-bold text-amber-800">Honest Challenges</p>
                <ul className="list-disc pl-4 text-xs text-slate-700 space-y-1">
                  {activeCareer.challenges.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 flex items-start gap-2.5">
              <Lightbulb className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
              <div className="text-xs text-slate-800">
                <p className="font-bold text-blue-800">Senior Insider Advice</p>
                <p className="mt-0.5 leading-relaxed">{activeCareer.mentorAdvice}</p>
              </div>
            </div>

            {/* Action Footer */}
            <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-slate-200/70">
              <button
                type="button"
                onClick={() => {
                  const title = activeCareer.title;
                  setActiveCareer(null);
                  onOpenStoryForCareer(title);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-800 hover:border-blue-300"
              >
                <Flame className="h-3.5 w-3.5 text-orange-500" />
                Live a &ldquo;Day in the Life&rdquo; Story
              </button>
              <button
                type="button"
                onClick={() => {
                  const id = activeCareer.id;
                  setActiveCareer(null);
                  onSendToBattle(id);
                }}
                className="prism-cta inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white"
              >
                <TrendingUp className="h-3.5 w-3.5" />
                Compare in Skill Battle
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
