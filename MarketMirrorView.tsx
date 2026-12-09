import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Briefcase,
  CalendarPlus,
  Download,
  ExternalLink,
  Globe,
  Plus,
  Search,
  Sparkles,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import type {
  ApplicationCard,
  CareerOSState,
  CareerReport,
  KanbanStage,
  OpportunityItem,
} from '../types/career';
import { buildGoogleCalendarUrl, downloadIcsReminder } from '../utils/calendarExport';

interface MarketMirrorViewProps {
  report: CareerReport;
  osState: CareerOSState;
  onBackToAnalysis: () => void;
  onAddOpportunities: (items: OpportunityItem[]) => void;
  onAddApplication: (card: ApplicationCard) => void;
  onMoveApplication: (id: string, stage: KanbanStage) => void;
  onDeleteApplication: (id: string) => void;
}

type MirrorTab = 'signals' | 'opportunities' | 'kanban';

const KANBAN_STAGES: { id: KanbanStage; label: string; tone: string }[] = [
  { id: 'saved', label: 'Saved', tone: 'bg-slate-100 text-slate-700' },
  { id: 'applied', label: 'Applied', tone: 'bg-blue-50 text-blue-800' },
  { id: 'assessment', label: 'Assessment', tone: 'bg-amber-50 text-amber-800' },
  { id: 'interview', label: 'Interview', tone: 'bg-indigo-50 text-indigo-800' },
  { id: 'offer', label: 'Offer', tone: 'bg-emerald-50 text-emerald-800' },
];

export const MarketMirrorView: React.FC<MarketMirrorViewProps> = ({
  report,
  osState,
  onBackToAnalysis,
  onAddOpportunities,
  onAddApplication,
  onMoveApplication,
  onDeleteApplication,
}) => {
  const [activeTab, setActiveTab] = useState<MirrorTab>('signals');
  const [scanning, setScanning] = useState(false);
  const [scanNote, setScanNote] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newOrg, setNewOrg] = useState('');
  const [newDeadline, setNewDeadline] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [cramAppId, setCramAppId] = useState<string | null>(null);

  const uniqueSources = new Set(report.citations.map((c) => c.source)).size;

  const handleLiveScan = async () => {
    setScanning(true);
    setScanNote(null);
    try {
      const resp = await fetch('/api/opportunities/scan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          roleTitle: report.careerPaths[0]?.title || 'Technology',
          educationStage: report.intakeSnapshot.educationStage,
          location: report.intakeSnapshot.targetLocation || 'India / Global',
          skills: report.intakeSnapshot.currentSkills,
        }),
      });
      const data = (await resp.json()) as { opportunities?: OpportunityItem[]; error?: string };
      if (!resp.ok) throw new Error(data.error || 'Live scan unavailable');
      if (data.opportunities && data.opportunities.length > 0) {
        onAddOpportunities(data.opportunities);
        setScanNote(`Refreshed ${data.opportunities.length} stage-matched verified opportunities for ${report.careerPaths[0]?.title || 'your target track'}.`);
      } else {
        setScanNote('All curated verified programs for your stage are already active below.');
      }
    } catch (err) {
      setScanNote(err instanceof Error ? err.message : 'Opportunity refresh failed.');
    } finally {
      setScanning(false);
    }
  };

  const trackOpportunity = (opp: OpportunityItem) => {
    const exists = osState.applications.some(
      (a) => a.title.toLowerCase() === opp.title.toLowerCase()
    );
    if (exists) {
      setActiveTab('kanban');
      return;
    }
    onAddApplication({
      id: `app-${Date.now()}`,
      title: opp.title,
      organization: opp.organization,
      kind: opp.kind,
      stage: 'saved',
      deadline: opp.deadline && /^\d{4}-\d{2}-\d{2}$/.test(opp.deadline) ? opp.deadline : undefined,
      url: opp.officialUrl,
      notes: opp.whyItMatches,
      createdAt: new Date().toISOString(),
    });
    setActiveTab('kanban');
  };

  const handleCreateCustomApp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newOrg.trim()) return;
    onAddApplication({
      id: `app-${Date.now()}`,
      title: newTitle.trim(),
      organization: newOrg.trim(),
      kind: 'internship',
      stage: 'saved',
      deadline: newDeadline || undefined,
      url: newUrl.trim() || undefined,
      createdAt: new Date().toISOString(),
    });
    setNewTitle('');
    setNewOrg('');
    setNewDeadline('');
    setNewUrl('');
    setShowAddForm(false);
  };

  const cramCard = osState.applications.find((a) => a.id === cramAppId) ?? null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="max-w-2xl space-y-1.5">
          <p className="text-xs font-medium text-slate-500">
            Market Mirror · Live Grounding, Opportunity Radar & Application Kanban
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Live Market Intelligence & Opportunity Pipeline
          </h1>
          <p className="text-sm leading-relaxed text-slate-600">
            Inspect verified hiring citations, discover stage-checked hackathons/internships/scholarships with calendar reminders, and manage applications on a live Kanban board.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1">
            {(
              [
                { id: 'signals', label: `Signals (${report.citations.length})`, icon: Globe },
                { id: 'opportunities', label: `Radar (${osState.opportunities.length})`, icon: Search },
                { id: 'kanban', label: `Kanban (${osState.applications.length})`, icon: Briefcase },
              ] as const
            ).map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    activeTab === t.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  {t.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onBackToAnalysis}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Analysis
          </button>
        </div>
      </div>

      {/* TAB 1: Live Hiring Signals & Citations */}
      {activeTab === 'signals' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs text-slate-500">Grounded Citations</p>
              <p className="mt-1 font-mono-tabular text-2xl font-bold text-slate-900">
                {report.citations.length}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs text-slate-500">Unique Publishers</p>
              <p className="mt-1 font-mono-tabular text-2xl font-bold text-slate-900">
                {uniqueSources}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs text-slate-500">Market Scope</p>
              <p className="mt-1 truncate text-sm font-semibold text-slate-900">
                {report.intakeSnapshot.targetLocation?.trim() || 'Global / Flexible'}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs text-slate-500">Observed Date</p>
              <p className="mt-1 font-mono-tabular text-sm font-semibold text-slate-900">
                {new Date(report.generatedAt).toLocaleDateString()}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
            <section className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
                <Globe className="h-4 w-4 text-blue-600" aria-hidden="true" />
                <h2 className="font-display text-lg font-semibold text-slate-900">
                  Verified Search Grounding Sources
                </h2>
              </div>

              {report.citations.length > 0 ? (
                <ul className="divide-y divide-slate-100">
                  {report.citations.map((citation, index) => (
                    <li key={citation.id} className="py-4 first:pt-4 last:pb-0 space-y-1.5">
                      <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs text-slate-500">
                        <span className="font-mono-tabular">
                          Source {String(index + 1).padStart(2, '0')} · {citation.source}
                        </span>
                        {citation.linkedPathTitle && <span>Path: {citation.linkedPathTitle}</span>}
                      </div>
                      <a
                        href={citation.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-start gap-1.5 font-display text-base font-semibold text-blue-700 hover:underline"
                      >
                        <span>{citation.title}</span>
                        <ExternalLink className="mt-1 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      </a>
                      <p className="text-xs sm:text-sm leading-relaxed text-slate-600">
                        {citation.signalSummary}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="py-6 text-xs text-slate-500">
                  No market citations are attached to this report yet. Re-run Quick Intake to refresh hiring benchmarks.
                </p>
              )}
            </section>

            <aside className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
                <TrendingUp className="h-4 w-4 text-blue-600" aria-hidden="true" />
                <h2 className="font-display text-lg font-semibold text-slate-900">
                  Demand Signal by Career Path
                </h2>
              </div>
              <ul className="divide-y divide-slate-100">
                {report.careerPaths.map((path) => (
                  <li key={path.rank} className="py-4 first:pt-4 last:pb-0 space-y-1.5">
                    <div className="flex items-baseline justify-between text-xs text-slate-500">
                      <span className="font-mono-tabular">
                        #{path.rank} · {path.demandTrend}
                      </span>
                      <span className="font-mono-tabular font-semibold text-slate-900">
                        {path.fitScore}% fit
                      </span>
                    </div>
                    <h3 className="font-display text-sm font-bold text-slate-900">{path.title}</h3>
                    <p className="text-xs leading-relaxed text-slate-600">{path.marketDemandSignal}</p>
                    {path.typicalCompensationRange && (
                      <p className="font-mono-tabular text-[11px] text-slate-500">
                        {path.typicalCompensationRange}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            </aside>
          </div>
        </div>
      )}

      {/* TAB 2: Live Opportunity Radar */}
      {activeTab === 'opportunities' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
            <div className="text-xs text-slate-600">
              <strong className="text-slate-900">Verified Official Programs + Live Search Radar:</strong>{' '}
              Every card shows eligibility constraints and supports 1-click Google Calendar & `.ics` reminders.
            </div>
            <button
              type="button"
              disabled={scanning}
              onClick={handleLiveScan}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {scanning ? 'Refreshing Radar…' : 'Refresh Matched Opportunities'}
            </button>
          </div>

          {scanNote && (
            <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-xs text-blue-900">
              {scanNote}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {osState.opportunities.map((opp) => {
              const gcalUrl =
                opp.deadline && /^\d{4}-\d{2}-\d{2}$/.test(opp.deadline)
                  ? buildGoogleCalendarUrl({
                      title: opp.title,
                      dateIso: opp.deadline,
                      details: opp.whyItMatches,
                      url: opp.officialUrl,
                    })
                  : null;
              return (
                <article
                  key={opp.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-700">
                          {opp.kind}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            opp.sourceType === 'live-search'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-blue-50 text-blue-700'
                          }`}
                        >
                          {opp.sourceType === 'live-search' ? 'Live Search' : 'Verified Portal'}
                        </span>
                      </div>
                      <span className="font-mono-tabular text-xs font-bold text-blue-700">
                        {opp.matchScore}% match
                      </span>
                    </div>

                    <a
                      href={opp.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-display text-base font-bold text-slate-900 hover:text-blue-700"
                    >
                      {opp.title}
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                    </a>
                    <p className="text-xs font-medium text-slate-500">
                      {opp.organization} · Deadline: <strong className="text-slate-800">{opp.deadline || 'Rolling'}</strong>
                    </p>
                    <p className="text-xs text-slate-600 leading-relaxed">{opp.whyItMatches}</p>
                    <p className="text-[11px] text-slate-500">Eligibility: {opp.eligibilityNote}</p>

                    {opp.eligibilityWarning && (
                      <div className="flex items-start gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] font-medium text-amber-900">
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5 text-amber-600" />
                        <span>{opp.eligibilityWarning}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => trackOpportunity(opp)}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Track in Kanban
                    </button>
                    {gcalUrl && (
                      <a
                        href={gcalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <CalendarPlus className="h-3.5 w-3.5 text-blue-600" />
                        Google Cal
                      </a>
                    )}
                    {opp.deadline && /^\d{4}-\d{2}-\d{2}$/.test(opp.deadline) && (
                      <button
                        type="button"
                        onClick={() =>
                          downloadIcsReminder({
                            title: opp.title,
                            dateIso: opp.deadline!,
                            details: opp.whyItMatches,
                            url: opp.officialUrl,
                          })
                        }
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <Download className="h-3.5 w-3.5" />
                        .ics
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: Application Kanban Board + 48-Hr Cram Brief */}
      {activeTab === 'kanban' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-600">
              Advance opportunities across stages. Move any item to <strong>Assessment</strong> or <strong>Interview</strong> to open an instant 48-hour prep cram brief.
            </p>
            <button
              type="button"
              onClick={() => setShowAddForm((s) => !s)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Custom Application
            </button>
          </div>

          {showAddForm && (
            <form
              onSubmit={handleCreateCustomApp}
              className="rounded-2xl border border-slate-200 bg-white p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs"
            >
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Role or hackathon title"
                className="rounded-lg border border-slate-200 px-3 py-2"
              />
              <input
                type="text"
                required
                value={newOrg}
                onChange={(e) => setNewOrg(e.target.value)}
                placeholder="Company / Organization"
                className="rounded-lg border border-slate-200 px-3 py-2"
              />
              <input
                type="date"
                value={newDeadline}
                onChange={(e) => setNewDeadline(e.target.value)}
                className="rounded-lg border border-slate-200 px-3 py-2"
              />
              <div className="flex gap-2">
                <input
                  type="url"
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                  placeholder="https://..."
                  className="flex-1 rounded-lg border border-slate-200 px-3 py-2"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-3 py-2 font-semibold text-white hover:bg-blue-700"
                >
                  Save
                </button>
              </div>
            </form>
          )}

          {cramCard && (
            <div className="rounded-2xl border-2 border-indigo-200 bg-indigo-50/50 p-5 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <p className="font-display text-sm font-bold text-indigo-950">
                  48-Hour Cram Brief — {cramCard.title} ({cramCard.organization})
                </p>
                <button
                  type="button"
                  onClick={() => setCramAppId(null)}
                  className="font-semibold text-indigo-700 hover:underline"
                >
                  Close
                </button>
              </div>
              <ul className="list-disc pl-4 space-y-1 text-indigo-950">
                <li>
                  <strong>Verified proof to lead with:</strong>{' '}
                  {osState.verifiedProofs.map((p) => `${p.skill} (${p.score}/100)`).join(', ') ||
                    'Complete 1 Proof Studio challenge before the screen.'}
                </li>
                <li>
                  <strong>Top gap to review in the next 4 hours:</strong>{' '}
                  {report.skillGaps[0]?.skill || 'Core role fundamentals'} — prepare a 90-second architecture explanation.
                </li>
                <li>
                  <strong>Delivery drill:</strong> Run 2 timed questions in Interview Lab targeting 125–150 WPM and zero filler words.
                </li>
              </ul>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3">
            {KANBAN_STAGES.map((col) => {
              const cards = osState.applications.filter((a) => a.stage === col.id);
              return (
                <div
                  key={col.id}
                  className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3 space-y-3 min-h-[240px]"
                >
                  <div className="flex items-center justify-between">
                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${col.tone}`}>
                      {col.label}
                    </span>
                    <span className="font-mono-tabular text-xs font-semibold text-slate-500">
                      {cards.length}
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {cards.map((card) => (
                      <div
                        key={card.id}
                        className="rounded-xl border border-slate-200 bg-white p-3 space-y-2 text-xs shadow-2xs"
                      >
                        <div className="flex items-start justify-between gap-1">
                          <p className="font-semibold text-slate-900 leading-snug">{card.title}</p>
                          <button
                            type="button"
                            onClick={() => onDeleteApplication(card.id)}
                            aria-label={`Remove ${card.title}`}
                            className="text-slate-400 hover:text-rose-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <p className="text-[11px] text-slate-500">{card.organization}</p>
                        {card.deadline && (
                          <p className="font-mono-tabular text-[10px] font-semibold text-amber-700">
                            Due {card.deadline}
                          </p>
                        )}
                        <select
                          aria-label={`Move ${card.title} stage`}
                          value={card.stage}
                          onChange={(e) => onMoveApplication(card.id, e.target.value as KanbanStage)}
                          className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-700"
                        >
                          {KANBAN_STAGES.map((s) => (
                            <option key={s.id} value={s.id}>
                              Stage: {s.label}
                            </option>
                          ))}
                        </select>
                        {(card.stage === 'assessment' || card.stage === 'interview') && (
                          <button
                            type="button"
                            onClick={() => setCramAppId(card.id)}
                            className="w-full rounded-lg bg-indigo-50 border border-indigo-200 px-2 py-1 text-[11px] font-semibold text-indigo-800 hover:bg-indigo-100"
                          >
                            Open 48-Hr Cram Brief
                          </button>
                        )}
                      </div>
                    ))}
                    {cards.length === 0 && (
                      <p className="py-6 text-center text-[11px] text-slate-400">No items</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
