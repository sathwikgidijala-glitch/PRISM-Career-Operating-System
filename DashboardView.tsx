import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  BarChart3,
  BookOpenCheck,
  Bot,
  Briefcase,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Compass,
  CircleUserRound,
  Flame,
  Gamepad2,
  GitBranch,
  Globe2,
  History,
  HelpCircle,
  Layers3,
  LockKeyhole,
  LogIn,
  Mic,
  Orbit,
  Radar,
  Rocket,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  Trophy,
  UserRoundPlus,
  Users,
  Zap,
  X,
} from 'lucide-react';
import type {
  AgentApprovalItem,
  CareerOSState,
  CareerProgressState,
  CareerReport,
  FunProgressState,
  LanguageCode,
  WorkspaceView,
} from '../types/career';
import { computeGamification } from '../utils/funEngines';
import { t } from '../utils/i18n';
import { computeReadinessBreakdown } from '../utils/workspaceEngine';
import { PrismDisplay } from './PrismDisplay';

interface DashboardViewProps {
  report: CareerReport | null;
  progress: CareerProgressState;
  osState: CareerOSState;
  funState: FunProgressState;
  language: LanguageCode;
  onNavigate: (view: WorkspaceView) => void;
  onLoadDemo: (personaId: 'demo-rohan' | 'demo-ananya') => void;
  onApproveItem: (item: AgentApprovalItem) => void;
  onDismissItem: (itemId: string) => void;
  onOpenCopilot: () => void;
  onLogWeeklySprint: (minutes: number) => void;
  onUpdateWeeklyGoal: (minutes: number) => void;
}

const DAILY_SLOTS = [15, 30, 60, 120] as const;

const BASE_CAMP_CHAPTERS = [
  ['01', 'Know Your North Star', 'Interests, energy, values'],
  ['02', 'Try the Future', 'Three-minute career test drives'],
  ['03', 'Compare Your Paths', 'Salary, demand, difficulty'],
  ['04', 'Choose Your Direction', 'Evidence-weighted fit'],
  ['05', 'Build Your GPS Route', '30 / 60 / 90-day roadmap'],
  ['06', 'Learn the Fundamentals', 'Subjects, courses, certifications'],
  ['07', 'Ship Proof of Work', 'Projects that demonstrate skill'],
  ['08', 'Verify Your Abilities', 'Viva, code audit, real evidence'],
  ['09', 'Close the Skill Gaps', 'Resume Roast & JD Compiler'],
  ['10', 'Practice the Pressure', 'Boss Battle Interview Arena'],
  ['11', 'Find Your Opportunity', 'Market Radar & application Kanban'],
  ['12', 'Present Your Story', 'Career DNA, portfolio, parent brief'],
  ['13', 'Launch and Compound', 'Weekly goals, streaks, lifelong growth'],
] as const;

const BASE_CAMP_DETAILS = [
  { objective: 'Find the signals that make work feel energizing.', milestones: ['Complete Quick Intake', 'Name 3 interests', 'Choose your decision style'], view: 'intake' as WorkspaceView },
  { objective: 'Experience the work before committing to the label.', milestones: ['Run a 3-Minute Test Drive', 'Read one Day-in-Life story', 'Save a reality check'], view: 'simulator' as WorkspaceView },
  { objective: 'See the trade-offs instead of chasing one shiny title.', milestones: ['Open Skill Battle', 'Compare salary and demand', 'Record a path comparison'], view: 'arcade' as WorkspaceView },
  { objective: 'Turn exploration into a clear, evidence-weighted direction.', milestones: ['Generate Career GPS', 'Review top 3 matches', 'Choose a target role'], view: 'analysis' as WorkspaceView },
  { objective: 'Convert the direction into a route that can reroute.', milestones: ['Review Day 30', 'Review Day 60', 'Review Day 90'], view: 'analysis' as WorkspaceView },
  { objective: 'Build the academic and practical foundation for the role.', milestones: ['Open subject guide', 'Pick one course', 'Pick one certification'], view: 'universe' as WorkspaceView },
  { objective: 'Ship something that makes your capability visible.', milestones: ['Create a proof project', 'Publish a README', 'Add a measurable result'], view: 'proof' as WorkspaceView },
  { objective: 'Replace claims with verified evidence and a defensible story.', milestones: ['Run code audit or viva', 'Answer a verifier question', 'Earn a verified skill'], view: 'proof' as WorkspaceView },
  { objective: 'Close the distance between your resume and the job you want.', milestones: ['Roast your resume', 'Compile a target JD', 'Inject a skill sprint'], view: 'gap-ats' as WorkspaceView },
  { objective: 'Practice high-pressure communication before it counts.', milestones: ['Start Boss Battle', 'Use STAR structure', 'Earn an interview rank'], view: 'interview' as WorkspaceView },
  { objective: 'Turn readiness into a focused opportunity pipeline.', milestones: ['Scan Market Radar', 'Save an opportunity', 'Track one application'], view: 'market-mirror' as WorkspaceView },
  { objective: 'Package your progress into a story people can remember.', milestones: ['Generate DNA Card', 'Open Proof Passport', 'Create a parent brief'], view: 'career-card' as WorkspaceView },
  { objective: 'Compound small actions until your future has momentum.', milestones: ['Log a focus sprint', 'Protect your streak', 'Reach the weekly goal'], view: 'dashboard' as WorkspaceView },
] as const;

const DASHBOARD_CATEGORIES = [
  { title: 'Discover', subtitle: 'Career Universe, test drives, Day-in-Life stories', icon: Compass, gradient: 'from-cyan-400 to-blue-600', view: 'universe' as WorkspaceView },
  { title: 'Build', subtitle: 'Roadmaps, skill graphs, projects, verified proof', icon: Layers3, gradient: 'from-violet-500 to-fuchsia-600', view: 'skill-graph' as WorkspaceView },
  { title: 'Learn', subtitle: 'Subjects, courses, certifications and focus sprints', icon: BookOpenCheck, gradient: 'from-emerald-400 to-teal-600', view: 'universe' as WorkspaceView },
  { title: 'Compete', subtitle: 'Skill Blitz, Skill Battle, DNA Card and What-If', icon: Gamepad2, gradient: 'from-orange-400 to-rose-600', view: 'arcade' as WorkspaceView },
  { title: 'Get Selected', subtitle: 'Resume, ATS, interviews and market opportunities', icon: Radar, gradient: 'from-blue-500 to-indigo-700', view: 'gap-ats' as WorkspaceView },
  { title: 'Stay on Track', subtitle: 'Weekly goals, history, streaks and milestones', icon: BarChart3, gradient: 'from-fuchsia-500 to-purple-700', view: 'history' as WorkspaceView },
] as const;

const FAQS = [
  ['Where is my career data stored?', 'Your workspace, history, preferences and progress are stored locally in this browser by default. PRISM v3 is keyless and does not require a Gemini API key.'],
  ['Does PRISM sell or share my information?', 'No. PRISM does not sell your career profile. Local tools run in the browser or on the built-in local career engine. Only features that explicitly connect to an external service should transmit the minimum data needed for that feature.'],
  ['Can I delete my records?', 'Yes. Open Activity & Search History to delete individual records, clear a category, or remove the full local history. Clearing browser site data also removes the local workspace.'],
  ['Is an account required?', 'No. You can use PRISM as a guest and start immediately. An account is useful only when you want a synced profile across devices; the dashboard includes a clear account entry point.'],
  ['How does the AI make decisions?', 'PRISM tools are designed to propose, explain and score. You remain the decision-maker. Roadmap reroutes, applications and milestones never change without your action.'],
] as const;

interface LocalAccount {
  name: string;
  email: string;
  provider: 'guest' | 'managed';
  createdAt: string;
}

export function DashboardView({
  report,
  progress,
  osState,
  funState,
  language,
  onNavigate,
  onLoadDemo,
  onApproveItem,
  onDismissItem,
  onOpenCopilot,
  onLogWeeklySprint,
  onUpdateWeeklyGoal,
}: DashboardViewProps) {
  const [selectedMinutes, setSelectedMinutes] = useState<(typeof DAILY_SLOTS)[number]>(30);
  const [activeChapter, setActiveChapter] = useState(0);
  const [faqOpen, setFaqOpen] = useState<number | null>(0);
  const [account, setAccount] = useState<LocalAccount | null>(() => {
    try {
      const raw = localStorage.getItem('prism_account_v1');
      return raw ? (JSON.parse(raw) as LocalAccount) : null;
    } catch {
      return null;
    }
  });
  const [accountPanelOpen, setAccountPanelOpen] = useState(false);
  const [managedAccountLoading, setManagedAccountLoading] = useState(true);
  const [accountName, setAccountName] = useState('');
  const [accountEmail, setAccountEmail] = useState('');

  useEffect(() => {
    let cancelled = false;
    fetch('/api/auth/me', { credentials: 'include' })
      .then((response) => (response.ok ? response.json() : null))
      .then((result: { authenticated?: boolean; user?: { name?: string; email?: string } } | null) => {
        if (cancelled || !result?.authenticated || !result.user) return;
        const managed: LocalAccount = {
          name: result.user.name || 'Signed-in Explorer',
          email: result.user.email || 'Managed account',
          provider: 'managed',
          createdAt: new Date().toISOString(),
        };
        setAccount(managed);
        try {
          localStorage.setItem('prism_account_v1', JSON.stringify(managed));
        } catch {
          // Session remains available in memory.
        }
      })
      .catch(() => undefined)
      .finally(() => {
        if (!cancelled) setManagedAccountLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);
  const readiness = useMemo(
    () => computeReadinessBreakdown(report, progress, osState),
    [report, progress, osState]
  );
  const gamification = useMemo(
    () => computeGamification(report, progress, osState, funState),
    [report, progress, osState, funState]
  );
  const ringRadius = 46;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference - (gamification.weeklyPct / 100) * ringCircumference;

  const missedIds = progress.missedTaskIds ?? [];
  const pendingApprovals = osState.approvals.filter((a) => a.status === 'pending');

  const journeyPct = Math.round(((activeChapter + 1) / BASE_CAMP_CHAPTERS.length) * 100);
  const chapterMilestones = useMemo(() => {
    const roadmapTasks = report
      ? [...report.roadmap[30].tasks, ...report.roadmap[60].tasks, ...report.roadmap[90].tasks]
      : [];
    const completedRoadmap = roadmapTasks.filter((task) => progress.completedTaskIds.includes(task.id)).length;
    const raw = [
      [Boolean(report), 3],
      [osState.testDrives.length > 0 || funState.storiesRead > 0, 3],
      [funState.battlesRun > 0, 3],
      [Boolean(report), 3],
      [completedRoadmap > 0, Math.min(3, roadmapTasks.length || 3)],
      [Boolean(report?.skillGaps.length), 3],
      [osState.verifiedProofs.length > 0, 3],
      [osState.verifiedProofs.length > 0, 3],
      [funState.resumesRoasted > 0 || osState.jdAnalyses.length > 0, 3],
      [osState.interviewSessions.length > 0, 3],
      [osState.applications.length > 0 || osState.opportunities.length > 0, 3],
      [Boolean(report?.careerCard), 3],
      [gamification.weeklyPct >= 100 || funState.focusSessionsCompleted > 0, 3],
    ] as const;
    return raw.map(([active, total]) => ({ completed: active ? total : 0, total, active }));
  }, [report, progress.completedTaskIds, osState, funState, gamification.weeklyPct]);
  const activeChapterDetail = BASE_CAMP_DETAILS[activeChapter];
  const activeChapterMilestones = chapterMilestones[activeChapter];
  const saveGuestAccount = () => {
    const next: LocalAccount = {
      name: accountName.trim() || report?.intakeSnapshot.name || 'PRISM Explorer',
      email: accountEmail.trim() || 'guest@prism.local',
      provider: 'guest',
      createdAt: new Date().toISOString(),
    };
    setAccount(next);
    setAccountPanelOpen(false);
    try {
      localStorage.setItem('prism_account_v1', JSON.stringify(next));
    } catch {
      // local-only account still works for this session
    }
  };

  const allTasks = useMemo(() => {
    if (!report) return [];
    return [
      ...report.roadmap[30].tasks.map((t) => ({ ...t, horizon: 30 as const })),
      ...report.roadmap[60].tasks.map((t) => ({ ...t, horizon: 60 as const })),
      ...report.roadmap[90].tasks.map((t) => ({ ...t, horizon: 90 as const })),
    ];
  }, [report]);

  const nextTask = useMemo(
    () => allTasks.find((t) => !progress.completedTaskIds.includes(t.id)),
    [allTasks, progress.completedTaskIds]
  );

  const upcomingApps = useMemo(() => {
    return [...osState.applications]
      .filter((a) => a.deadline && /^\d{4}-\d{2}-\d{2}$/.test(a.deadline))
      .sort((a, b) => (a.deadline ?? '').localeCompare(b.deadline ?? ''))
      .slice(0, 3);
  }, [osState.applications]);

  // Context-grounded daily sprint plan tailored to available minutes
  const dailyPlan = useMemo(() => {
    const items: { title: string; mins: number; why: string; view: WorkspaceView }[] = [];
    if (missedIds.length > 0) {
      items.push({
        title: `Approve GPS reroute for ${missedIds.length} slipped milestone(s)`,
        mins: 5,
        why: 'Keeps your 90-day timeline realistic without dropping deliverables.',
        view: 'analysis',
      });
    }
    if (nextTask) {
      const workMins = Math.min(selectedMinutes - (items.length ? 5 : 0), selectedMinutes >= 60 ? 45 : 20);
      if (workMins >= 10) {
        items.push({
          title: `Focused block: ${nextTask.title}`,
          mins: workMins,
          why: `Advances Day ${nextTask.horizon} deliverable (${nextTask.deliverable}).`,
          view: 'analysis',
        });
      }
    }
    if (osState.verifiedProofs.length === 0 && selectedMinutes >= 30) {
      items.push({
        title: 'Earn your first Verified Skill badge in Proof Studio',
        mins: 15,
        why: 'Verified proofs carry 2x weight in Hireability and Career Readiness.',
        view: 'proof',
      });
    } else if (selectedMinutes >= 60) {
      items.push({
        title: 'Run a 2-question voice pace & STAR drill in Interview Lab',
        mins: 15,
        why: 'Tracks WPM, filler words, and strengthens technical story framing.',
        view: 'interview',
      });
    }
    if (selectedMinutes >= 120) {
      items.push({
        title: 'Compile a live JD in Gap & ATS Studio and inject top missing skill',
        mins: 30,
        why: 'Aligns your roadmap directly to active hiring requirements.',
        view: 'gap-ats',
      });
    }
    if (items.length === 0) {
      items.push({
        title: 'Complete Quick Intake or explore a seeded CareerOS demo',
        mins: 15,
        why: 'Unlocks your interactive Skill Graph, ROI Simulator, and live Market Mirror.',
        view: 'intake',
      });
    }
    return items;
  }, [missedIds.length, nextTask, osState.verifiedProofs.length, selectedMinutes]);

  const breakdownRows = [
    { label: 'Career Direction', data: readiness.direction },
    { label: 'Verified Proof of Work', data: readiness.provenSkills },
    { label: 'GPS Roadmap Execution', data: readiness.roadmapExecution },
    { label: 'JD Hireability & ATS', data: readiness.jobFit },
    { label: 'Interview Readiness', data: readiness.interviewReadiness },
    { label: 'Applications Pipeline', data: readiness.applications },
  ];

  const moduleCards: {
    view: WorkspaceView;
    title: string;
    subtitle: string;
    badge: string;
    icon: typeof Compass;
    gradient: string;
  }[] = [
    {
      view: 'universe',
      title: 'Career & Subject Universe',
      subtitle: 'Explore 30+ careers (Astronaut, Doctor, IPS, Architect, CA, Author) by subject & courses.',
      badge: '16 Subjects',
      icon: Globe2,
      gradient: 'from-cyan-500 to-blue-600',
    },
    {
      view: 'arcade',
      title: 'Fun Arcade: Skill Battle & Blitz',
      subtitle: 'Side-by-side career comparator, 60s Skill Blitz quiz, Career DNA Card & What-If Machine.',
      badge: `Best ${funState.blitzBestScore}`,
      icon: Gamepad2,
      gradient: 'from-purple-500 to-fuchsia-600',
    },
    {
      view: 'skill-graph',
      title: 'Interactive Skill Graph & Pivot Map',
      subtitle: 'Zoomable prerequisite DAG & What-If career transfer simulator.',
      badge: 'Visual DAG',
      icon: GitBranch,
      gradient: 'from-violet-500 to-indigo-600',
    },
    {
      view: 'simulator',
      title: 'Day-in-Life Stories, ROI & Parent Brief',
      subtitle: 'Narrative career stories, 3-min test drive, 10-yr ROI chart & EN/HI/TE brief.',
      badge: 'Stories + ROI',
      icon: TrendingUp,
      gradient: 'from-emerald-500 to-teal-600',
    },
    {
      view: 'proof',
      title: 'Proof-of-Work Studio',
      subtitle: 'Real GitHub code audit + viva + in-browser executable skill sandbox.',
      badge: `${osState.verifiedProofs.length} Verified`,
      icon: ShieldCheck,
      gradient: 'from-blue-500 to-cyan-500',
    },
    {
      view: 'gap-ats',
      title: 'Resume Roast & Boost + JD ATS',
      subtitle: 'Instant friendly resume critique & rewrite, keyword heatmap & 4-week sprint.',
      badge: 'Roast + Boost',
      icon: Target,
      gradient: 'from-rose-500 to-orange-500',
    },
    {
      view: 'interview',
      title: 'Boss Battle Mock Interview Arena',
      subtitle: 'Challenge Founder / FAANG / UPSC bosses with WPM pace, STAR power-ups & S-rank.',
      badge: `${osState.interviewSessions.length} Runs`,
      icon: Mic,
      gradient: 'from-fuchsia-500 to-pink-600',
    },
    {
      view: 'market-mirror',
      title: 'Live Market Radar & Kanban',
      subtitle: 'Hiring signals, opportunities, .ics calendar & pipeline board.',
      badge: `${osState.applications.length} Tracked`,
      icon: Briefcase,
      gradient: 'from-amber-500 to-orange-600',
    },
    {
      view: 'history',
      title: 'Activity & Search History',
      subtitle: 'Inspect every search, viewed career, roast, quiz & battle — delete records anytime.',
      badge: 'Full Control',
      icon: History,
      gradient: 'from-slate-600 to-indigo-600',
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-5 sm:py-8 space-y-6">
      {/* Advanced motion command deck */}
      <section className="prism-command-deck relative overflow-hidden rounded-[2rem] border border-slate-800/30 bg-[#080d24] px-5 py-6 text-white shadow-2xl sm:px-8 sm:py-8">
        <div className="prism-deck-grid" aria-hidden="true" />
        <div className="prism-orbit prism-orbit-one" aria-hidden="true" />
        <div className="prism-orbit prism-orbit-two" aria-hidden="true" />
        <div className="relative z-10 grid grid-cols-1 gap-8 xl:grid-cols-[1.35fr_0.65fr] xl:items-end">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-[0.22em] text-cyan-300">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-300/25 bg-cyan-300/10 px-3 py-1.5"><Orbit className="h-3.5 w-3.5" /> Base Camp // Online</span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-fuchsia-300/25 bg-fuchsia-300/10 px-3 py-1.5"><Zap className="h-3.5 w-3.5" /> Keyless Career Intelligence</span>
            </div>
            <div className="max-w-3xl space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-slate-400">PRISM CareerOS · Mission Control</p>
              <h1 className="font-display text-4xl font-black leading-[0.95] tracking-[-0.04em] sm:text-6xl">
                Discover your next <span className="prism-neon-text">possible.</span>
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
                A high-signal career operating system for exploring paths, building proof, and turning uncertainty into your own thirteen-chapter route.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" onClick={() => onNavigate('intake')} className="prism-deck-cta inline-flex items-center gap-2 rounded-xl px-4 py-3 text-xs font-bold text-white">
                <Rocket className="h-4 w-4" /> Start my Base Camp <ChevronRight className="h-4 w-4" />
              </button>
              <button type="button" onClick={() => onNavigate('universe')} className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-xs font-bold text-slate-200 hover:bg-white/10">
                <Globe2 className="h-4 w-4" /> Explore the Universe
              </button>
            </div>
          </div>
          <div className="space-y-3">
            <PrismDisplay chapter={activeChapter + 1} progress={journeyPct} level={gamification.level} />
            <div className="relative rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur-xl">
            <div className="mb-4 flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400"><span>Journey telemetry</span><span className="text-cyan-300">{journeyPct}% routed</span></div>
            <div className="mb-4 h-2 overflow-hidden rounded-full bg-white/10"><div className="prism-progress-beam h-full rounded-full" style={{ width: `${journeyPct}%` }} /></div>
            <div className="flex items-end justify-between gap-3">
              <div><p className="text-3xl font-black tracking-tight">{String(activeChapter + 1).padStart(2, '0')}<span className="text-base text-slate-500"> / 13</span></p><p className="mt-1 text-xs font-semibold text-slate-300">{BASE_CAMP_CHAPTERS[activeChapter][1]}</p></div>
              <button type="button" onClick={() => setActiveChapter((c) => (c + 1) % BASE_CAMP_CHAPTERS.length)} className="rounded-lg border border-cyan-300/30 bg-cyan-300/10 px-3 py-2 text-[11px] font-bold text-cyan-200 hover:bg-cyan-300/20">Advance chapter</button>
            </div>
            <div className="mt-5 grid grid-cols-7 gap-1.5">{BASE_CAMP_CHAPTERS.map((chapter, index) => <button key={chapter[0]} type="button" title={chapter[1]} onClick={() => setActiveChapter(index)} className={`h-1.5 rounded-full transition-all ${index <= activeChapter ? 'bg-cyan-300 shadow-[0_0_10px_rgba(103,232,249,0.85)]' : 'bg-white/15 hover:bg-white/30'}`} />)}</div>
            </div>
          </div>
        </div>
      </section>

      {/* Base Camp chapter rail */}
      <section className="rounded-2xl border border-slate-200/70 bg-white/80 p-4 shadow-sm backdrop-blur-xl sm:p-5">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3"><div><p className="text-[10px] font-bold uppercase tracking-[0.2em] text-blue-600">Base Camp / 13 Chapters</p><h2 className="mt-1 font-display text-xl font-black text-slate-900">Your career journey, rendered as a route</h2></div><p className="max-w-sm text-right text-xs text-slate-500">Move one chapter at a time. PRISM keeps the route flexible when your evidence changes.</p></div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">{BASE_CAMP_CHAPTERS.map((chapter, index) => { const milestone = chapterMilestones[index]; const chapterPct = Math.round((milestone.completed / milestone.total) * 100); return <button key={chapter[0]} type="button" onClick={() => setActiveChapter(index)} className={`group rounded-xl border p-3 text-left transition-all ${index === activeChapter ? 'border-blue-500 bg-blue-50 shadow-[0_8px_24px_-12px_rgba(37,99,235,0.55)]' : milestone.completed === milestone.total ? 'border-emerald-200 bg-emerald-50/60' : 'border-slate-200 bg-slate-50/60 hover:-translate-y-0.5 hover:border-blue-300'}`}><div className="flex items-center justify-between"><span className={`font-mono-tabular text-[10px] font-black ${milestone.completed === milestone.total ? 'text-emerald-600' : 'text-blue-600'}`}>{chapter[0]}</span>{milestone.completed === milestone.total ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" /> : <span className="font-mono-tabular text-[9px] font-bold text-slate-400">{milestone.completed}/{milestone.total}</span>}</div><p className="mt-2 text-[11px] font-bold leading-tight text-slate-900">{chapter[1]}</p><p className="mt-1 text-[10px] leading-tight text-slate-500">{chapter[2]}</p><div className="mt-2 h-1 overflow-hidden rounded-full bg-slate-200"><div className={`h-full rounded-full transition-all ${milestone.completed === milestone.total ? 'bg-emerald-500' : 'bg-blue-500'}`} style={{ width: `${chapterPct}%` }} /></div></button>; })}</div>
        <div className="mt-4 grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 md:grid-cols-[0.85fr_1.15fr] md:p-5">
          <div><div className="flex items-center justify-between gap-3"><div><p className="font-mono-tabular text-[10px] font-black uppercase tracking-[0.18em] text-blue-600">Chapter {BASE_CAMP_CHAPTERS[activeChapter][0]} / 13</p><h3 className="mt-1 font-display text-lg font-black text-slate-900">{BASE_CAMP_CHAPTERS[activeChapter][1]}</h3></div><span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-bold text-slate-600">{activeChapterMilestones.completed}/{activeChapterMilestones.total} milestones</span></div><p className="mt-3 text-xs leading-relaxed text-slate-600">{activeChapterDetail.objective}</p><div className="mt-4 flex items-center gap-3"><div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200"><div className="h-full rounded-full bg-gradient-to-r from-cyan-500 via-blue-600 to-fuchsia-500 transition-all duration-500" style={{ width: `${Math.round((activeChapterMilestones.completed / activeChapterMilestones.total) * 100)}%` }} /></div><span className="font-mono-tabular text-xs font-black text-blue-700">{Math.round((activeChapterMilestones.completed / activeChapterMilestones.total) * 100)}%</span></div><button type="button" onClick={() => onNavigate(activeChapterDetail.view)} className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2.5 text-xs font-bold text-white hover:bg-blue-700">Open chapter workspace <ArrowRight className="h-3.5 w-3.5" /></button></div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">{activeChapterDetail.milestones.map((milestoneText, index) => { const done = index < activeChapterMilestones.completed; return <button key={milestoneText} type="button" onClick={() => onNavigate(activeChapterDetail.view)} className={`group rounded-xl border p-3 text-left transition-all hover:-translate-y-0.5 ${done ? 'border-emerald-200 bg-emerald-50' : 'border-slate-200 bg-white hover:border-blue-300'}`}><div className="flex items-center justify-between"><span className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-black ${done ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-500'}`}>{done ? '✓' : String(index + 1).padStart(2, '0')}</span><ChevronRight className="h-3.5 w-3.5 text-slate-400 transition-transform group-hover:translate-x-0.5" /></div><p className="mt-3 text-[11px] font-bold leading-relaxed text-slate-800">{milestoneText}</p><p className={`mt-1 text-[10px] font-semibold ${done ? 'text-emerald-700' : 'text-slate-500'}`}>{done ? 'Milestone complete' : 'Next action'}</p></button>; })}</div>
        </div>
      </section>

      {/* Account + how it works strip */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between gap-3"><div className="flex items-center gap-3"><span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white"><CircleUserRound className="h-5 w-5" /></span><div><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">PRISM account</p><h2 className="font-display text-base font-black text-slate-900">{account?.name ?? 'Guest Explorer'}</h2></div></div><span className="rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-700">{account ? 'Local profile active' : 'Guest mode'}</span></div>
          <p className="mt-4 text-xs leading-relaxed text-slate-600">Start without sign-in. Create a local account to label your workspace, then connect the project’s managed sign-in later for cross-device sync.</p>
          <button type="button" onClick={() => setAccountPanelOpen(true)} className="mt-4 inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-800 hover:border-blue-400 hover:text-blue-700"><LogIn className="h-3.5 w-3.5" /> {account ? 'Manage account' : 'Create account / Sign in'}</button>
          <div className="mt-4 flex items-center gap-2 text-[10px] text-slate-500"><LockKeyhole className="h-3.5 w-3.5 text-emerald-600" /> Local-first data handling · delete anytime</div>
        </div>
        <div className="rounded-2xl border border-blue-200 bg-gradient-to-br from-blue-50 via-white to-violet-50 p-5 shadow-sm"><div className="flex items-center gap-2"><HelpCircle className="h-5 w-5 text-blue-600" /><h2 className="font-display text-base font-black text-slate-900">How the app works</h2></div><div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3"><div className="rounded-xl border border-blue-100 bg-white/80 p-3"><span className="font-mono-tabular text-[10px] font-black text-blue-600">01 / EXPLORE</span><p className="mt-1 text-xs font-bold text-slate-900">Tell PRISM what energizes you</p></div><div className="rounded-xl border border-violet-100 bg-white/80 p-3"><span className="font-mono-tabular text-[10px] font-black text-violet-600">02 / BUILD</span><p className="mt-1 text-xs font-bold text-slate-900">Follow a flexible proof-led route</p></div><div className="rounded-xl border border-emerald-100 bg-white/80 p-3"><span className="font-mono-tabular text-[10px] font-black text-emerald-600">03 / LAUNCH</span><p className="mt-1 text-xs font-bold text-slate-900">Practice, apply and compound momentum</p></div></div><p className="mt-4 text-xs leading-relaxed text-slate-600">Every module turns a vague question into a next action. You stay in control; PRISM’s engines explain the evidence behind each recommendation.</p></div>
      </section>

      {/* Category launcher */}
      <section className="space-y-3"><div className="flex items-end justify-between gap-3"><div><p className="text-[10px] font-bold uppercase tracking-[0.2em] text-fuchsia-600">Mission categories</p><h2 className="font-display text-xl font-black text-slate-900">Choose your operating mode</h2></div><span className="hidden text-xs text-slate-500 sm:block">Six ways to move forward today</span></div><div className="grid grid-cols-2 gap-3 md:grid-cols-3">{DASHBOARD_CATEGORIES.map((category) => { const Icon = category.icon; return <button key={category.title} type="button" onClick={() => onNavigate(category.view)} className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition-all hover:-translate-y-1 hover:border-blue-300 hover:shadow-xl"><div className={`absolute -right-8 -top-8 h-24 w-24 rounded-full bg-gradient-to-br ${category.gradient} opacity-10 blur-xl transition-opacity group-hover:opacity-25`} /><div className={`relative inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br ${category.gradient} text-white shadow-md`}><Icon className="h-4 w-4" /></div><h3 className="relative mt-3 text-sm font-black text-slate-900">{category.title}</h3><p className="relative mt-1 text-[11px] leading-relaxed text-slate-600">{category.subtitle}</p><span className="relative mt-3 inline-flex items-center gap-1 text-[10px] font-bold text-blue-600">Open mode <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" /></span></button>; })}</div></section>

      {/* Top Hero Strip */}
      <section className="prism-hero-card rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                {t(language, 'hero.badge')}
              </span>
              {osState.activePersonaId !== 'custom' && (
                <span className="inline-flex items-center rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-xs font-medium text-amber-800">
                  Demo Workspace Active
                </span>
              )}
              {missedIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => onNavigate('analysis')}
                  className="inline-flex items-center rounded-full bg-rose-50 border border-rose-200 px-2.5 py-0.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                >
                  {missedIds.length} Missed Milestone — GPS Reroute Ready
                </button>
              )}
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              {report?.intakeSnapshot.name
                ? `${report.intakeSnapshot.name}’s ${t(language, 'hero.commandCenter')}`
                : t(language, 'hero.defaultTitle')}
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              {report
                ? `Active direction: ${report.careerPaths[0]?.title ?? 'Target Role'} (${report.intakeSnapshot.weeklyHoursAvailable} hrs/wk · ${report.intakeSnapshot.targetLocation || 'Global'}). Every skill proof, JD sprint, and roadmap reroute syncs automatically.`
                : 'Start with Quick Intake for your own profile, or jump straight into a pre-built Indian student workspace to explore every upgraded PRISM module immediately.'}
            </p>
          </div>

          {/* Instant Demo Switcher + Copilot CTA */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onLoadDemo('demo-rohan')}
              className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                osState.activePersonaId === 'demo-rohan'
                  ? 'border-blue-600 bg-blue-50 text-blue-800'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              Demo: Rohan (B.Tech)
            </button>
            <button
              type="button"
              onClick={() => onLoadDemo('demo-ananya')}
              className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                osState.activePersonaId === 'demo-ananya'
                  ? 'border-blue-600 bg-blue-50 text-blue-800'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              Demo: Ananya (Class 10)
            </button>
            <button
              type="button"
              onClick={onOpenCopilot}
              className="prism-cta inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white"
            >
              <Bot className="h-3.5 w-3.5" aria-hidden="true" />
              {t(language, 'btn.askCopilot')}
            </button>
          </div>
        </div>
      </section>

      {/* Weekly Goal Progress Ring + Career XP, Streaks & Badges Strip */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Animated SVG Progress Ring */}
          <div className="lg:col-span-5 flex items-center gap-5">
            <div className="relative h-28 w-28 shrink-0">
              <svg className="h-28 w-28 -rotate-90" viewBox="0 0 112 112" aria-label="Weekly goal progress ring">
                <circle
                  cx="56"
                  cy="56"
                  r={ringRadius}
                  fill="none"
                  stroke="currentColor"
                  className="text-slate-200/70"
                  strokeWidth="10"
                />
                <circle
                  cx="56"
                  cy="56"
                  r={ringRadius}
                  fill="none"
                  stroke="url(#prismRingGrad)"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  className="transition-all duration-500"
                />
                <defs>
                  <linearGradient id="prismRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#3b82f6" />
                    <stop offset="50%" stopColor="#8b5cf6" />
                    <stop offset="100%" stopColor="#ec4899" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-mono-tabular text-xl font-extrabold text-slate-900">
                  {gamification.weeklyPct}%
                </span>
                <span className="text-[10px] font-semibold text-slate-500">WEEKLY</span>
              </div>
            </div>

            <div className="space-y-1.5 min-w-0">
              <h2 className="font-display text-base font-bold text-slate-900">
                {t(language, 'weekly.title')}
              </h2>
              <p className="text-xs text-slate-600">
                <strong>{Math.round(gamification.weeklyLoggedMinutes / 60 * 10) / 10}h</strong> /{' '}
                <strong>{Math.round(gamification.weeklyGoalMinutes / 60 * 10) / 10}h</strong> completed this week
              </p>
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => onLogWeeklySprint(30)}
                  className="prism-cta rounded-lg px-3 py-1.5 text-[11px] font-bold text-white"
                >
                  {t(language, 'weekly.logSprint')}
                </button>
                <select
                  aria-label="Weekly goal hours"
                  value={gamification.weeklyGoalMinutes}
                  onChange={(e) => onUpdateWeeklyGoal(Number(e.target.value))}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-[11px] font-semibold text-slate-700"
                >
                  <option value={180}>Goal: 3h/wk</option>
                  <option value={300}>Goal: 5h/wk</option>
                  <option value={480}>Goal: 8h/wk</option>
                  <option value={720}>Goal: 12h/wk</option>
                </select>
              </div>
            </div>
          </div>

          {/* XP Level Bar + Streak Flame + Achievement Badges */}
          <div className="lg:col-span-7 space-y-3 border-t lg:border-t-0 lg:border-l border-slate-100 pt-4 lg:pt-0 lg:pl-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-1 text-xs font-bold text-amber-800">
                  <Flame className="h-3.5 w-3.5 text-orange-500" />
                  {gamification.streakDays}-Day Streak
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-purple-50 border border-purple-200 px-2.5 py-1 text-xs font-bold text-purple-700">
                  <Trophy className="h-3.5 w-3.5" />
                  Lv.{gamification.level} {gamification.levelTitle}
                </span>
              </div>
              <span className="font-mono-tabular text-xs font-extrabold text-blue-600">
                {gamification.totalXp} XP
              </span>
            </div>

            <div className="space-y-1">
              <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-blue-600 transition-all duration-500"
                  style={{ width: `${gamification.levelProgressPct}%` }}
                />
              </div>
              <p className="text-[11px] text-slate-500">
                {gamification.xpIntoLevel} / {gamification.xpForNextLevel} XP to Level {gamification.level + 1}
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {gamification.badges.map((badge) => (
                <span
                  key={badge.id}
                  title={badge.description}
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                    badge.unlocked
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                      : 'border-slate-200 bg-slate-50 text-slate-400'
                  }`}
                >
                  {badge.unlocked ? '★' : '○'} {badge.label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Main 2-Column Command Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: 6-Factor Readiness Engine */}
        <section className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Evidence-Weighted Career Readiness
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Transparent progress signal computed strictly from verified proofs, shipped tasks, and rubric scores—never a job guarantee.
              </p>
            </div>
            <div className="text-right shrink-0">
              <div className="font-mono-tabular text-3xl font-bold text-blue-600">
                {readiness.total}
                <span className="text-sm font-medium text-slate-400">/100</span>
              </div>
              <div className="text-[11px] font-medium text-slate-500">Composite Index</div>
            </div>
          </div>

          <div className="space-y-3">
            {breakdownRows.map((row) => {
              const pct = Math.round((row.data.score / row.data.max) * 100);
              return (
                <div key={row.label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800">{row.label}</span>
                    <span className="font-mono-tabular text-slate-600">
                      {row.data.score} / {row.data.max} pts
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-blue-600 transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-slate-500">{row.data.note}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Right: Daily Capacity Planner & Approval Queue */}
        <div className="lg:col-span-5 space-y-6">
          {/* Daily Capacity Planner */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-blue-600" aria-hidden="true" />
                <h2 className="font-display text-base font-bold text-slate-900">Plan My Day</h2>
              </div>
              <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
                {DAILY_SLOTS.map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => setSelectedMinutes(mins)}
                    className={`rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${
                      selectedMinutes === mins
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {mins >= 60 ? `${mins / 60}h` : `${mins}m`}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2.5">
              {dailyPlan.map((step, idx) => (
                <button
                  key={`${step.title}-${idx}`}
                  type="button"
                  onClick={() => onNavigate(step.view)}
                  className="w-full text-left rounded-xl border border-slate-200 bg-slate-50/70 p-3 hover:border-blue-300 hover:bg-blue-50/40 transition-colors group"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-semibold text-slate-900 group-hover:text-blue-700">
                      {idx + 1}. {step.title}
                    </p>
                    <span className="font-mono-tabular shrink-0 rounded bg-white border border-slate-200 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                      {step.mins}m
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-600">{step.why}</p>
                </button>
              ))}
            </div>
          </section>

          {/* Human-in-the-Loop Approval Queue */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-slate-900">
                Agent Approval Queue
              </h2>
              <span className="font-mono-tabular rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                {pendingApprovals.length} pending
              </span>
            </div>
            <p className="text-xs text-slate-500">
              PRISM agents propose actions—nothing changes your roadmap or applications until you approve.
            </p>

            {pendingApprovals.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-500">
                <CheckCircle2 className="h-4 w-4 mx-auto mb-1 text-emerald-600" aria-hidden="true" />
                All agent proposals reviewed.
              </div>
            ) : (
              <div className="space-y-2.5">
                {pendingApprovals.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-blue-800">
                        {item.agentName}
                      </span>
                      <span className="text-[10px] font-medium text-slate-400">
                        Requires approval
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-slate-900">{item.title}</p>
                    <p className="text-[11px] text-slate-600 leading-relaxed">{item.rationale}</p>
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => onApproveItem(item)}
                        className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-blue-700"
                      >
                        <Check className="h-3 w-3" aria-hidden="true" />
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => onDismissItem(item.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 hover:bg-slate-100"
                      >
                        <X className="h-3 w-3" aria-hidden="true" />
                        Not now
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Upgraded Operating System Modules Grid */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-slate-900">
            PRISM CareerOS Modules
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('career-card')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
          >
            Open Proof Passport <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {moduleCards.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.view}
                type="button"
                onClick={() => onNavigate(card.view)}
                className="text-left rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 hover:border-blue-300 hover:-translate-y-0.5 hover:shadow-lg transition-all group flex flex-col justify-between gap-3"
              >
                <div className="flex items-center justify-between">
                  <div
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${card.gradient} text-white shadow-md group-hover:scale-105 transition-transform`}
                  >
                    <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                  </div>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                    {card.badge}
                  </span>
                </div>
                <div>
                  <h3 className="font-display text-sm font-bold text-slate-900 group-hover:text-blue-700">
                    {card.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">{card.subtitle}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Bottom Row: Deadlines + Activity Feed */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-bold text-slate-900">Upcoming Deadlines</h2>
            <button
              type="button"
              onClick={() => onNavigate('market-mirror')}
              className="text-xs font-semibold text-blue-600 hover:underline"
            >
              Open Kanban
            </button>
          </div>
          {upcomingApps.length === 0 ? (
            <p className="text-xs text-slate-500">
              No dated applications yet. Shortlist opportunities in Market Mirror to track deadlines.
            </p>
          ) : (
            <div className="space-y-2">
              {upcomingApps.map((app) => {
                const daysLeft = Math.ceil(
                  (new Date(`${app.deadline}T00:00:00Z`).getTime() - Date.now()) / 86400000
                );
                return (
                  <div
                    key={app.id}
                    className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-3 py-2.5 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-slate-900">{app.title}</p>
                      <p className="text-[11px] text-slate-500">
                        {app.organization} · Stage: <span className="capitalize">{app.stage}</span>
                      </p>
                    </div>
                    <span
                      className={`font-mono-tabular rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        daysLeft <= 10 ? 'bg-amber-100 text-amber-800' : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {daysLeft >= 0 ? `${daysLeft}d left` : 'Overdue'}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-blue-600" aria-hidden="true" />
            <h2 className="font-display text-sm font-bold text-slate-900">Workspace Activity Log</h2>
          </div>
          {osState.activityLog.length === 0 ? (
            <p className="text-xs text-slate-500">
              Actions across Proof Studio, Gap Compiler, Roadmap, and Interview Lab appear here.
            </p>
          ) : (
            <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
              {osState.activityLog.slice(0, 6).map((entry) => (
                <div key={entry.id} className="flex items-start gap-2.5 text-xs">
                  <span className="mt-1 h-1.5 w-1.5 rounded-full bg-blue-600 shrink-0" />
                  <div className="min-w-0">
                    <span className="font-semibold text-slate-800">{entry.module}:</span>{' '}
                    <span className="text-slate-600">{entry.summary}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* FAQ / data handling */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end"><div><p className="text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-600">Trust layer</p><h2 className="mt-1 font-display text-xl font-black text-slate-900">FAQs & data handling</h2></div><div className="flex items-center gap-2 text-[11px] font-semibold text-slate-500"><ShieldCheck className="h-4 w-4 text-emerald-600" /> Local-first by default</div></div>
        <div className="mt-4 grid gap-2 md:grid-cols-2">{FAQS.map(([question, answer], index) => <div key={question} className="rounded-xl border border-slate-200 bg-slate-50/70"><button type="button" onClick={() => setFaqOpen(faqOpen === index ? null : index)} className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-xs font-bold text-slate-900"><span>{question}</span><ChevronRight className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${faqOpen === index ? 'rotate-90 text-blue-600' : ''}`} /></button>{faqOpen === index && <p className="border-t border-slate-200 px-4 pb-4 pt-3 text-xs leading-relaxed text-slate-600">{answer}</p>}</div>)}</div>
      </section>

      {/* Branded footer */}
      <footer className="relative overflow-hidden rounded-2xl border border-slate-800/20 bg-slate-950 px-5 py-6 text-white shadow-xl sm:px-7">
        <div className="absolute -right-10 -top-16 h-48 w-48 rounded-full bg-blue-500/20 blur-3xl" /><div className="absolute -bottom-20 left-1/3 h-44 w-44 rounded-full bg-fuchsia-500/15 blur-3xl" />
        <div className="relative grid gap-6 md:grid-cols-[1.3fr_1fr_1fr]"><div><div className="flex items-center gap-2"><span className="prism-brand-text text-2xl font-black">PRISM</span><span className="rounded-md bg-white/10 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-cyan-200">CareerOS v3.0</span></div><p className="mt-3 max-w-md text-xs leading-relaxed text-slate-400">Discover different career possibilities. Build evidence. Make your next decision with more clarity and less noise.</p></div><div><p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">Built for the journey</p><p className="mt-3 text-xs leading-relaxed text-slate-300">13 Base Camp chapters<br />30+ career paths and subjects<br />9 regional languages<br />Keyless, local-first workspace</p></div><div><p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">Product promise</p><p className="mt-3 text-xs leading-relaxed text-slate-300">You decide. PRISM proposes.<br />Your records stay under your control.<br />No job outcome is guaranteed.</p></div></div><div className="relative mt-6 border-t border-white/10 pt-4 text-[10px] leading-relaxed text-slate-500">Built by Sai Charan Sathwik Gidijala, 2026 PRISM CareerOS- Discover Different Career Possibilities, All Rights Reserved</div>
      </footer>

      {accountPanelOpen && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="PRISM account"><div className="w-full max-w-md rounded-2xl border border-white/20 bg-white p-5 shadow-2xl sm:p-6"><div className="flex items-start justify-between gap-3"><div><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-blue-600">PRISM account</p><h2 className="mt-1 font-display text-xl font-black text-slate-900">Keep your journey identifiable</h2></div><button type="button" onClick={() => setAccountPanelOpen(false)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700" aria-label="Close account dialog"><X className="h-4 w-4" /></button></div><p className="mt-3 text-xs leading-relaxed text-slate-600">PRISM works without sign-in. Use managed OAuth to connect your account across supported devices, or create a local guest profile immediately. No password is collected here.</p><div className="mt-5 space-y-3"><label className="block text-xs font-bold text-slate-700">Display name<input value={accountName} onChange={(event) => setAccountName(event.target.value)} placeholder={report?.intakeSnapshot.name || 'Your name'} className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500" /></label><label className="block text-xs font-bold text-slate-700">Email for your local profile<input value={accountEmail} onChange={(event) => setAccountEmail(event.target.value)} placeholder="you@example.com" type="email" className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500" /></label></div><div className="mt-5 flex flex-wrap items-center justify-between gap-2"><span className="inline-flex items-center gap-1.5 text-[10px] text-slate-500"><LockKeyhole className="h-3.5 w-3.5 text-emerald-600" /> No password stored</span><div className="flex flex-wrap gap-2">{account?.provider !== 'managed' && <button type="button" onClick={() => { window.location.href = '/api/auth/login'; }} className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2.5 text-xs font-bold text-blue-700 hover:bg-blue-100"><LogIn className="h-3.5 w-3.5" /> Sign in with Google / managed account</button>}<button type="button" onClick={saveGuestAccount} className="prism-cta rounded-xl px-4 py-2.5 text-xs font-bold text-white">{account ? 'Save local profile' : 'Create local account'}</button></div></div><div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-[11px] leading-relaxed text-amber-800"><strong>Account sync note:</strong> Google Cloud Storage stores files; it is not an identity provider. The secure button uses the project’s managed OAuth portal, which may offer Google sign-in.</div></div></div>}
    </div>
  );
}
