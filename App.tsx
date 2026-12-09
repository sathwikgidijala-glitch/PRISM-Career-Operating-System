/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Briefcase,
  Compass,
  FileBadge2,
  Flame,
  Gamepad2,
  GitBranch,
  Globe2,
  History,
  LayoutDashboard,
  Mic,
  MonitorDown,
  RefreshCw,
  ShieldCheck,
  SlidersHorizontal,
  Target,
  Timer,
  TrendingUp,
  X,
} from 'lucide-react';
import { AnalysisLoadingState } from './components/AnalysisLoadingState';
import { CareerAnalysisView } from './components/CareerAnalysisView';
import { CareerArcadeView } from './components/CareerArcadeView';
import { CareerCardView } from './components/CareerCardView';
import { CareerCopilot } from './components/CareerCopilot';
import { CareerUniverseView } from './components/CareerUniverseView';
import { ConfettiBurst } from './components/ConfettiBurst';
import { DashboardView } from './components/DashboardView';
import { FocusTimerWidget } from './components/FocusTimerWidget';
import { GapAtsView } from './components/GapAtsView';
import { HistoryView } from './components/HistoryView';
import { IntakeScreen } from './components/IntakeScreen';
import { InterviewLabView } from './components/InterviewLabView';
import { LanguageSwitcher } from './components/LanguageSwitcher';
import { MarketMirrorView } from './components/MarketMirrorView';
import { OfflineIndicator } from './components/OfflineIndicator';
import { ProofStudioView } from './components/ProofStudioView';
import { PWAInstallButton } from './components/PWAInstallButton';
import { SimulatorView } from './components/SimulatorView';
import { SkillGraphView } from './components/SkillGraphView';
import { ThemeSwitcher } from './components/ThemeSwitcher';
import { createEmptyOSState, DEMO_WORKSPACES } from './data/demoWorkspaces';
import { usePWAInstall } from './hooks/usePWAInstall';
import type {
  AgentApprovalItem,
  ApplicationCard,
  CareerIntake,
  CareerOSState,
  CareerProgressState,
  CareerReport,
  CopilotMessage,
  FunProgressState,
  HistoryCategory,
  InterviewSessionRecord,
  JdGapAnalysis,
  KanbanStage,
  LanguageCode,
  OpportunityItem,
  ParentBriefResult,
  RerouteProposal,
  TestDriveResult,
  UserHistoryEntry,
  VerifiedSkillProof,
  WorkspaceView,
} from './types/career';
import { parseAnalysisResponse } from './utils/analysisResponse';
import { computeGamification } from './utils/funEngines';
import { loadStoredLanguage, saveLanguage, t } from './utils/i18n';
import {
  buildDeterministicReroute,
  ensureRoadmapDueDates,
} from './utils/workspaceEngine';
import { applyThemeToDocument, loadStoredTheme, type ThemeId } from './utils/themes';
import { generateLocalCareerReport } from '../server/localCareerEngine';

const REPORT_STORAGE_KEY = 'prism_careeros_report_v1';
const PROGRESS_STORAGE_KEY = 'prism_careeros_progress_v1';
const OS_STATE_STORAGE_KEY = 'prism_careeros_state_v2';
const FUN_STATE_STORAGE_KEY = 'prism_fun_v3';
const USER_HISTORY_STORAGE_KEY = 'prism_history_v3';

const DEFAULT_FUN_STATE: FunProgressState = {
  bonusXp: 60,
  streakDays: 3,
  lastActiveDate: new Date().toISOString().slice(0, 10),
  weeklyGoalMinutes: 300,
  weeklyLoggedMinutes: 90,
  weeklyTasksTarget: 5,
  blitzBestScore: 0,
  blitzGamesPlayed: 0,
  resumesRoasted: 0,
  storiesRead: 0,
  battlesRun: 0,
  focusSessionsCompleted: 0,
  bossBattlesWon: 0,
};

function loadStoredFunState(): FunProgressState {
  try {
    const raw = localStorage.getItem(FUN_STATE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<FunProgressState>;
      if (parsed && typeof parsed.weeklyGoalMinutes === 'number') {
        const today = new Date().toISOString().slice(0, 10);
        const last = parsed.lastActiveDate || today;
        let streak = parsed.streakDays ?? 1;
        if (last !== today) {
          const diffDays = Math.round(
            (new Date(today).getTime() - new Date(last).getTime()) / (1000 * 60 * 60 * 24)
          );
          streak = diffDays === 1 ? streak + 1 : diffDays > 1 ? 1 : streak;
        }
        return { ...DEFAULT_FUN_STATE, ...parsed, streakDays: streak, lastActiveDate: today };
      }
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_FUN_STATE;
}

function loadStoredUserHistory(): UserHistoryEntry[] {
  try {
    const raw = localStorage.getItem(USER_HISTORY_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed as UserHistoryEntry[];
    }
  } catch {
    // ignore storage errors
  }
  return [
    {
      id: 'hist-welcome',
      category: 'milestone',
      title: 'PRISM CareerOS v3.0 Activated',
      detail: 'Unlocked Career Universe, Fun Arcade, Resume Roast & Boost, Day-in-Life Stories, Weekly Goal Ring & 9 Regional Languages.',
      timestamp: new Date().toISOString(),
      targetView: 'dashboard',
    },
  ];
}

const INITIAL_INTAKE: CareerIntake = {
  name: '',
  currentSkills: [],
  interests: [],
  educationStage: 'undergraduate',
  weeklyHoursAvailable: 12,
  targetLocation: '',
  careerGoalNote: '',
};

function isValidStoredReport(value: unknown): value is CareerReport {
  if (!value || typeof value !== 'object') return false;
  const r = value as Partial<CareerReport>;
  return Boolean(
    typeof r.id === 'string' &&
      r.id &&
      typeof r.matchScore === 'number' &&
      Array.isArray(r.careerPaths) &&
      Array.isArray(r.skillGaps) &&
      Array.isArray(r.citations) &&
      r.intakeSnapshot &&
      Array.isArray(r.intakeSnapshot.currentSkills) &&
      r.roadmap &&
      r.roadmap[30] &&
      r.roadmap[60] &&
      r.roadmap[90] &&
      r.careerCard
  );
}

function loadStoredReport(): CareerReport | null {
  try {
    const raw = localStorage.getItem(REPORT_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!isValidStoredReport(parsed)) {
      localStorage.removeItem(REPORT_STORAGE_KEY);
      return null;
    }
    return {
      ...parsed,
      roadmap: ensureRoadmapDueDates(parsed.roadmap, parsed.generatedAt),
    };
  } catch {
    return null;
  }
}

function loadStoredProgress(reportId: string): CareerProgressState {
  try {
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<CareerProgressState>;
      if (
        parsed &&
        parsed.reportId === reportId &&
        Array.isArray(parsed.completedTaskIds) &&
        Array.isArray(parsed.bridgedSkills)
      ) {
        return {
          reportId,
          completedTaskIds: parsed.completedTaskIds,
          missedTaskIds: Array.isArray(parsed.missedTaskIds) ? parsed.missedTaskIds : [],
          bridgedSkills: parsed.bridgedSkills,
          lastUpdatedAt: parsed.lastUpdatedAt ?? new Date().toISOString(),
        };
      }
    }
  } catch {
    // Ignore corrupted storage
  }
  return {
    reportId,
    completedTaskIds: [],
    missedTaskIds: [],
    bridgedSkills: [],
    lastUpdatedAt: new Date().toISOString(),
  };
}

function loadStoredOSState(): CareerOSState {
  try {
    const raw = localStorage.getItem(OS_STATE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<CareerOSState>;
      if (parsed && Array.isArray(parsed.verifiedProofs)) {
        return {
          ...createEmptyOSState(),
          ...parsed,
        };
      }
    }
  } catch {
    // Ignore corrupted storage
  }
  return DEMO_WORKSPACES['demo-rohan'].osState;
}

export default function App() {
  const [initialReport] = useState<CareerReport | null>(() => {
    const stored = loadStoredReport();
    return stored ?? DEMO_WORKSPACES['demo-rohan'].report;
  });
  const [report, setReport] = useState<CareerReport | null>(initialReport);
  const [activeView, setActiveView] = useState<WorkspaceView>(() => {
    if (typeof window === 'undefined') return 'dashboard';
    const param = new URLSearchParams(window.location.search).get('view');
    const allowed: WorkspaceView[] = [
      'dashboard',
      'universe',
      'arcade',
      'intake',
      'analysis',
      'skill-graph',
      'simulator',
      'proof',
      'gap-ats',
      'interview',
      'market-mirror',
      'career-card',
      'history',
    ];
    return param && allowed.includes(param as WorkspaceView)
      ? (param as WorkspaceView)
      : 'dashboard';
  });
  const [intakeDraft, setIntakeDraft] = useState<CareerIntake>(
    () => initialReport?.intakeSnapshot ?? INITIAL_INTAKE
  );
  const [intakeRevision, setIntakeRevision] = useState(0);
  const [progress, setProgress] = useState<CareerProgressState>(() => {
    const storedReport = loadStoredReport();
    if (storedReport) return loadStoredProgress(storedReport.id);
    return DEMO_WORKSPACES['demo-rohan'].progress;
  });
  const [osState, setOsState] = useState<CareerOSState>(() => loadStoredOSState());
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [copilotOpen, setCopilotOpen] = useState(false);
  const [installBannerDismissed, setInstallBannerDismissed] = useState(false);
  const [theme, setTheme] = useState<ThemeId>(() => loadStoredTheme());
  const [language, setLanguage] = useState<LanguageCode>(() => loadStoredLanguage());
  const [funState, setFunState] = useState<FunProgressState>(() => loadStoredFunState());
  const [userHistory, setUserHistory] = useState<UserHistoryEntry[]>(() => loadStoredUserHistory());
  const [focusOpen, setFocusOpen] = useState(false);
  const [confettiTrigger, setConfettiTrigger] = useState(0);
  const [confettiMessage, setConfettiMessage] = useState<string | null>(null);
  const [initialStoryCareer, setInitialStoryCareer] = useState<string | null>(null);
  const [initialBattleCareerId, setInitialBattleCareerId] = useState<string | null>(null);
  const { isInstalled } = usePWAInstall();
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    applyThemeToDocument(theme);
  }, [theme]);

  useEffect(() => {
    saveLanguage(language);
  }, [language]);

  useEffect(() => {
    try {
      localStorage.setItem(FUN_STATE_STORAGE_KEY, JSON.stringify(funState));
    } catch {
      // ignore quota errors
    }
  }, [funState]);

  useEffect(() => {
    try {
      localStorage.setItem(USER_HISTORY_STORAGE_KEY, JSON.stringify(userHistory));
    } catch {
      // ignore quota errors
    }
  }, [userHistory]);

  useEffect(() => {
    try {
      if (report) localStorage.setItem(REPORT_STORAGE_KEY, JSON.stringify(report));
      else localStorage.removeItem(REPORT_STORAGE_KEY);
    } catch {
      // Ignore quota errors
    }
  }, [report]);

  useEffect(() => {
    if (!progress.reportId) return;
    try {
      localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore quota errors
    }
  }, [progress]);

  useEffect(() => {
    try {
      localStorage.setItem(OS_STATE_STORAGE_KEY, JSON.stringify(osState));
    } catch {
      // Ignore quota errors
    }
  }, [osState]);

  useEffect(() => {
    return () => abortControllerRef.current?.abort();
  }, []);

  const logActivity = (module: string, summary: string) => {
    setOsState((prev) => ({
      ...prev,
      activityLog: [
        { id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, timestamp: new Date().toISOString(), module, summary },
        ...prev.activityLog,
      ].slice(0, 60),
    }));
  };

  const celebrate = (msg: string) => {
    setConfettiMessage(msg);
    setConfettiTrigger((n) => n + 1);
  };

  const logUserHistory = (
    category: HistoryCategory,
    title: string,
    detail: string,
    targetView?: WorkspaceView
  ) => {
    const entry: UserHistoryEntry = {
      id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      category,
      title,
      detail,
      timestamp: new Date().toISOString(),
      targetView,
    };
    setUserHistory((prev) => [entry, ...prev].slice(0, 200));
  };

  const awardXp = (deltaXp: number, reason?: string) => {
    setFunState((prev) => ({
      ...prev,
      bonusXp: prev.bonusXp + deltaXp,
      lastActiveDate: new Date().toISOString().slice(0, 10),
    }));
    if (reason) celebrate(`${reason} (+${deltaXp} XP)`);
  };

  const handleLogWeeklySprint = (minutes: number) => {
    setFunState((prev) => ({
      ...prev,
      weeklyLoggedMinutes: prev.weeklyLoggedMinutes + minutes,
      focusSessionsCompleted: prev.focusSessionsCompleted + 1,
      bonusXp: prev.bonusXp + Math.max(20, minutes),
    }));
    logUserHistory(
      'focus',
      `Logged ${minutes}m Focus Sprint`,
      `Added ${minutes} minutes toward your weekly career goal ring.`,
      'dashboard'
    );
    celebrate(`+${minutes}m Weekly Goal Sprint Logged!`);
  };

  const handleUpdateWeeklyGoal = (minutes: number) => {
    setFunState((prev) => ({ ...prev, weeklyGoalMinutes: minutes }));
    logUserHistory(
      'milestone',
      `Updated Weekly Goal to ${Math.round(minutes / 60)}h/week`,
      'Adjusted weekly career progress ring target.',
      'dashboard'
    );
  };

  const handleDeleteHistory = (id: string) => {
    setUserHistory((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearHistory = (category?: HistoryCategory | 'all') => {
    if (!category || category === 'all') {
      setUserHistory([]);
      return;
    }
    setUserHistory((prev) => prev.filter((item) => item.category !== category));
  };

  const gamification = computeGamification(report, progress, osState, funState);

  const handleLoadDemoWorkspace = (personaId: 'demo-rohan' | 'demo-ananya') => {
    abortControllerRef.current?.abort();
    setIsAnalyzing(false);
    setAnalysisError(null);
    const demo = DEMO_WORKSPACES[personaId];
    setReport(demo.report);
    setIntakeDraft(demo.report.intakeSnapshot);
    setIntakeRevision((r) => r + 1);
    setProgress(demo.progress);
    setOsState(demo.osState);
    setActiveView('dashboard');
  };

  const handleCancelAnalysis = () => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setIsAnalyzing(false);
    setAnalysisError(null);
    setActiveView('intake');
  };

  const handleSubmitIntake = async (intake: CareerIntake) => {
    setIntakeDraft(intake);

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setIsAnalyzing(true);
    setAnalysisError(null);

    try {
      let parsed: CareerReport;
      try {
        const response = await fetch('/api/analyze-career', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ intake }),
          signal: controller.signal,
        });
        const contentType = response.headers.get('content-type') ?? '';
        const responseText = await response.text();
        parsed = parseAnalysisResponse(responseText, contentType, response.status);
      } catch (fetchErr) {
        if (fetchErr instanceof DOMException && fetchErr.name === 'AbortError') throw fetchErr;
        // Seamless offline/local fallback — never block the user with an API error
        parsed = generateLocalCareerReport(intake);
      }
      const datedReport: CareerReport = {
        ...parsed,
        roadmap: ensureRoadmapDueDates(parsed.roadmap, parsed.generatedAt),
      };

      setReport(datedReport);
      setProgress({
        reportId: datedReport.id,
        completedTaskIds: [],
        missedTaskIds: [],
        bridgedSkills: [],
        lastUpdatedAt: new Date().toISOString(),
      });
      setOsState((prev) => ({
        ...prev,
        activePersonaId: 'custom',
        pendingReroute: null,
        activityLog: [
          {
            id: `act-${Date.now()}`,
            timestamp: new Date().toISOString(),
            module: 'Quick Intake',
            summary: `Generated CareerReport for ${datedReport.careerPaths[0]?.title || 'target path'}.`,
          },
          ...prev.activityLog,
        ].slice(0, 25),
      }));
      setActiveView('analysis');
    } catch (error: unknown) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      setAnalysisError(
        error instanceof Error ? error.message : 'Unable to complete career analysis right now.'
      );
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
        setIsAnalyzing(false);
      }
    }
  };

  const handleToggleTask = (taskId: string) => {
    setProgress((prev) => {
      const exists = prev.completedTaskIds.includes(taskId);
      const completedTaskIds = exists
        ? prev.completedTaskIds.filter((id) => id !== taskId)
        : [...prev.completedTaskIds, taskId];
      const missedTaskIds = (prev.missedTaskIds ?? []).filter((id) => id !== taskId);
      return {
        ...prev,
        completedTaskIds,
        missedTaskIds,
        lastUpdatedAt: new Date().toISOString(),
      };
    });
  };

  const handleToggleTaskMissed = (taskId: string) => {
    setProgress((prev) => {
      const currentMissed = prev.missedTaskIds ?? [];
      const exists = currentMissed.includes(taskId);
      const missedTaskIds = exists
        ? currentMissed.filter((id) => id !== taskId)
        : [...currentMissed, taskId];
      return {
        ...prev,
        missedTaskIds,
        lastUpdatedAt: new Date().toISOString(),
      };
    });
  };

  const handleToggleSkillBridged = (skill: string) => {
    setProgress((prev) => {
      const exists = prev.bridgedSkills.some((s) => s.toLowerCase() === skill.toLowerCase());
      const bridgedSkills = exists
        ? prev.bridgedSkills.filter((s) => s.toLowerCase() !== skill.toLowerCase())
        : [...prev.bridgedSkills, skill];
      return { ...prev, bridgedSkills, lastUpdatedAt: new Date().toISOString() };
    });
  };

  const handleApproveReroute = (proposal: RerouteProposal) => {
    if (!report) return;
    setReport({ ...report, roadmap: proposal.updatedRoadmap });
    setProgress((prev) => ({
      ...prev,
      missedTaskIds: [],
      lastUpdatedAt: new Date().toISOString(),
    }));
    setOsState((prev) => ({
      ...prev,
      pendingReroute: null,
      approvals: prev.approvals.map((a) =>
        a.actionType === 'reroute' ? { ...a, status: 'approved' } : a
      ),
    }));
    logActivity('GPS Roadmap', `Approved reroute for ${proposal.changes.length} slipped milestone(s).`);
  };

  const handleAddProof = (proof: VerifiedSkillProof) => {
    setOsState((prev) => ({
      ...prev,
      verifiedProofs: [
        proof,
        ...prev.verifiedProofs.filter((p) => p.skill.toLowerCase() !== proof.skill.toLowerCase()),
      ],
    }));
    logActivity('Proof Studio', `Verified ${proof.skill} (${proof.score}/100 · ${proof.verificationHash}).`);
  };

  const handleCompleteTestDrive = (result: TestDriveResult) => {
    setOsState((prev) => ({
      ...prev,
      testDrives: [result, ...prev.testDrives.filter((d) => d.roleTitle !== result.roleTitle)],
    }));
    logActivity('Test Drive', `Completed ${result.roleTitle} simulation (${result.instinctScore}/100).`);
  };

  const handleSaveParentBrief = (brief: ParentBriefResult) => {
    setOsState((prev) => ({
      ...prev,
      parentBriefs: [brief, ...prev.parentBriefs].slice(0, 6),
    }));
    logActivity('Parent Brief', `Generated ${brief.language.toUpperCase()} parent brief for ${brief.careerTitle}.`);
  };

  const handleSaveJdAnalysis = (analysis: JdGapAnalysis) => {
    setOsState((prev) => ({
      ...prev,
      jdAnalyses: [analysis, ...prev.jdAnalyses].slice(0, 8),
    }));
    logActivity('Gap & ATS Studio', `Compiled JD "${analysis.roleTitle}" (Hireability ${analysis.hireabilityScore}/100).`);
  };

  const handleInjectSprintToRoadmap = (analysis: JdGapAnalysis) => {
    if (!report) return;
    const today = Date.now();
    const newTasks = analysis.fourWeekSprint.map((w, idx) => ({
      id: `jd-sprint-${analysis.id}-w${w.week}`,
      title: w.taskTitle,
      description: `JD Gap Sprint (${analysis.roleTitle}) — Focus: ${w.focus}.`,
      estimatedHours: w.estimatedHours,
      deliverable: w.deliverable,
      dueDate: new Date(today + (idx + 1) * 7 * 86400000).toISOString().slice(0, 10),
      source: 'jd-sprint' as const,
    }));

    setReport({
      ...report,
      roadmap: {
        ...report.roadmap,
        30: {
          ...report.roadmap[30],
          tasks: [...newTasks, ...report.roadmap[30].tasks],
        },
      },
    });
    setOsState((prev) => ({
      ...prev,
      jdAnalyses: prev.jdAnalyses.map((item) =>
        item.id === analysis.id ? { ...item, sprintInjected: true } : item
      ),
    }));
    logActivity('GPS Roadmap', `Injected 4-week JD sprint for "${analysis.roleTitle}" into Day 1–30.`);
  };

  const handleUpdateBulletStatus = (
    analysisId: string,
    bulletId: string,
    status: 'accepted' | 'rejected'
  ) => {
    setOsState((prev) => {
      let changedText: string | null = null;
      const jdAnalyses = prev.jdAnalyses.map((a) => {
        if (a.id !== analysisId) return a;
        return {
          ...a,
          bulletDiffs: a.bulletDiffs.map((b) => {
            if (b.id !== bulletId) return b;
            changedText = b.suggested;
            return { ...b, status };
          }),
        };
      });

      let acceptedResumeBullets = prev.acceptedResumeBullets;
      if (changedText) {
        if (status === 'accepted') {
          acceptedResumeBullets = prev.acceptedResumeBullets.includes(changedText)
            ? prev.acceptedResumeBullets
            : [changedText, ...prev.acceptedResumeBullets].slice(0, 6);
        } else {
          acceptedResumeBullets = prev.acceptedResumeBullets.filter((b) => b !== changedText);
        }
      }

      return { ...prev, jdAnalyses, acceptedResumeBullets };
    });
  };

  const handleSaveInterviewSession = (session: InterviewSessionRecord) => {
    setOsState((prev) => ({
      ...prev,
      interviewSessions: [session, ...prev.interviewSessions].slice(0, 8),
    }));
    logActivity(
      'Interview Lab',
      `Completed ${session.roleTitle} mock (${session.averageScore}/10 · ${session.averageWpm} WPM).`
    );
  };

  const handleApproveQueueItem = (item: AgentApprovalItem) => {
    setOsState((prev) => ({
      ...prev,
      approvals: prev.approvals.map((a) => (a.id === item.id ? { ...a, status: 'approved' } : a)),
    }));
    if (item.actionType === 'reroute' && report) {
      const missed = progress.missedTaskIds ?? [];
      if (missed.length > 0) {
        const proposal = buildDeterministicReroute(
          report.roadmap,
          missed,
          report.intakeSnapshot.weeklyHoursAvailable
        );
        setOsState((prev) => ({ ...prev, pendingReroute: proposal }));
      }
      setActiveView('analysis');
      return;
    }
    if (item.actionType === 'opportunity') {
      const targetOpp = osState.opportunities.find((o) =>
        item.title.toLowerCase().includes(o.title.toLowerCase().slice(0, 14))
      );
      if (targetOpp) {
        const app: ApplicationCard = {
          id: `app-${Date.now()}`,
          title: targetOpp.title,
          organization: targetOpp.organization,
          kind: targetOpp.kind,
          stage: 'saved',
          deadline:
            targetOpp.deadline && /^\d{4}-\d{2}-\d{2}$/.test(targetOpp.deadline)
              ? targetOpp.deadline
              : undefined,
          url: targetOpp.officialUrl,
          notes: targetOpp.whyItMatches,
          createdAt: new Date().toISOString(),
        };
        setOsState((prev) => ({ ...prev, applications: [app, ...prev.applications] }));
        setActiveView('market-mirror');
      } else {
        setActiveView('simulator');
      }
    }
    logActivity('Approval Queue', `Approved ${item.agentName} proposal: ${item.title}`);
  };

  const handleDismissQueueItem = (itemId: string) => {
    setOsState((prev) => ({
      ...prev,
      approvals: prev.approvals.map((a) => (a.id === itemId ? { ...a, status: 'dismissed' } : a)),
    }));
  };

  const navItems: { id: WorkspaceView; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'dashboard', label: t(language, 'nav.dashboard'), icon: LayoutDashboard },
    { id: 'universe', label: t(language, 'nav.universe'), icon: Globe2 },
    { id: 'arcade', label: t(language, 'nav.arcade'), icon: Gamepad2 },
    { id: 'intake', label: t(language, 'nav.intake'), icon: SlidersHorizontal },
    { id: 'analysis', label: t(language, 'nav.analysis'), icon: Compass },
    { id: 'skill-graph', label: t(language, 'nav.skillGraph'), icon: GitBranch },
    { id: 'simulator', label: t(language, 'nav.simulator'), icon: TrendingUp },
    { id: 'proof', label: t(language, 'nav.proof'), icon: ShieldCheck },
    { id: 'gap-ats', label: t(language, 'nav.gapAts'), icon: Target },
    { id: 'interview', label: t(language, 'nav.interview'), icon: Mic },
    { id: 'market-mirror', label: t(language, 'nav.marketMirror'), icon: Briefcase },
    { id: 'career-card', label: t(language, 'nav.careerCard'), icon: FileBadge2 },
    { id: 'history', label: t(language, 'nav.history'), icon: History },
  ];

  const viewsRequiringReport = new Set<WorkspaceView>([
    'analysis',
    'skill-graph',
    'market-mirror',
    'career-card',
  ]);

  return (
    <div className="prism-app-shell min-h-screen overflow-x-hidden flex flex-col">
      {/* Top Bar */}
      <header className="prism-header border-b sticky top-0 z-30 print:hidden">
        <div className="prism-spectrum-bar" aria-hidden="true" />
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 py-2.5">
          <button
            type="button"
            onClick={() => {
              if (!isAnalyzing) setActiveView('dashboard');
            }}
            className="flex items-center gap-2 font-display text-lg sm:text-xl font-bold tracking-tight whitespace-nowrap shrink-0"
          >
            <span className="prism-brand-text text-xl sm:text-2xl font-extrabold tracking-tight">PRISM</span>
            <span className="prism-cta rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
              OS v3
            </span>
            {report && (
              <span className="hidden md:inline-block ml-2 text-xs font-medium text-slate-500 border-l border-slate-200 pl-3">
                {report.intakeSnapshot.name || 'Workspace'} · {report.careerPaths[0]?.title}
              </span>
            )}
          </button>

          {/* Right Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setActiveView('arcade')}
              title={`Level ${gamification.level} ${gamification.levelTitle} · ${gamification.totalXp} XP`}
              className="hidden md:inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-800 hover:bg-amber-100"
            >
              <Flame className="h-3.5 w-3.5 text-orange-500" />
              <span>{gamification.streakDays}d</span>
              <span className="text-slate-400">·</span>
              <span className="font-mono-tabular">Lv.{gamification.level}</span>
            </button>
            <button
              type="button"
              onClick={() => setFocusOpen((o) => !o)}
              aria-label="Open Focus Timer and Ambient Sounds"
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition-all ${
                focusOpen
                  ? 'prism-cta border-transparent text-white'
                  : 'border-slate-200/80 bg-white/90 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Timer className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{t(language, 'btn.focusTimer')}</span>
            </button>
            <LanguageSwitcher language={language} onChangeLanguage={setLanguage} />
            <ThemeSwitcher theme={theme} onChangeTheme={setTheme} />
            <button
              type="button"
              onClick={() => setActiveView('intake')}
              className="prism-cta inline-flex min-h-[38px] items-center rounded-xl px-3 py-1.5 text-xs font-semibold text-white"
            >
              {t(language, 'btn.newAnalysis')}
            </button>
          </div>
        </div>

        {/* Full-Width 10-Module Workspace Strip */}
        <nav
          aria-label="CareerOS module navigation"
          className="prism-nav-strip border-t"
        >
          <div className="mx-auto flex max-w-6xl items-center gap-1 overflow-x-auto px-4 sm:px-6 py-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={isAnalyzing}
                  onClick={() => setActiveView(item.id)}
                  className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-xl px-2.5 py-1 text-xs font-semibold transition-all whitespace-nowrap shrink-0 disabled:opacity-50 ${
                    active
                      ? 'prism-cta text-white'
                      : 'text-slate-600 hover:bg-white hover:text-slate-900 hover:-translate-y-[0.5px]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  {item.label}
                </button>
              );
            })}
          </div>
        </nav>
      </header>

      {/* Main Workspace */}
      <main className="flex-1">
        {!isInstalled && !installBannerDismissed && !isAnalyzing && (
          <div className="border-b border-slate-200 bg-slate-100/80 print:hidden">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-2">
              <div className="flex items-center gap-2 text-xs text-slate-700">
                <MonitorDown className="h-4 w-4 shrink-0 text-blue-600" aria-hidden="true" />
                <span>
                  Install <strong className="font-semibold text-slate-900">PRISM CareerOS</strong> on your laptop or phone for standalone launch and offline workspace access.
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <PWAInstallButton variant="primary" />
                <button
                  type="button"
                  onClick={() => setInstallBannerDismissed(true)}
                  aria-label="Dismiss install banner"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-200/70"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        )}

        {analysisError && !isAnalyzing && (
          <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-5">
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-900"
            >
              <div className="max-w-3xl">
                <p className="font-semibold">Market Analysis Error</p>
                <p className="mt-0.5 text-red-800">{analysisError}</p>
              </div>
              <button
                type="button"
                onClick={() => handleSubmitIntake(intakeDraft)}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-red-300 bg-white px-4 py-2 text-xs font-semibold text-red-900 hover:bg-red-100"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                Retry Analysis
              </button>
            </div>
          </div>
        )}

        {isAnalyzing && (
          <AnalysisLoadingState intake={intakeDraft} onCancel={handleCancelAnalysis} />
        )}

        {!isAnalyzing && activeView === 'dashboard' && (
          <DashboardView
            report={report}
            progress={progress}
            osState={osState}
            funState={funState}
            language={language}
            onNavigate={(view) => setActiveView(view)}
            onLoadDemo={handleLoadDemoWorkspace}
            onApproveItem={handleApproveQueueItem}
            onDismissItem={handleDismissQueueItem}
            onOpenCopilot={() => setCopilotOpen(true)}
            onLogWeeklySprint={handleLogWeeklySprint}
            onUpdateWeeklyGoal={handleUpdateWeeklyGoal}
          />
        )}

        {!isAnalyzing && activeView === 'universe' && (
          <CareerUniverseView
            language={language}
            onLogHistory={(category, title, detail) =>
              logUserHistory(category, title, detail, 'universe')
            }
            onOpenStoryForCareer={(careerTitle) => {
              setInitialStoryCareer(careerTitle);
              setActiveView('simulator');
            }}
            onSendToBattle={(careerId) => {
              setInitialBattleCareerId(careerId);
              setActiveView('arcade');
            }}
          />
        )}

        {!isAnalyzing && activeView === 'arcade' && (
          <CareerArcadeView
            language={language}
            report={report}
            progress={progress}
            osState={osState}
            funState={funState}
            totalXp={gamification.totalXp}
            initialBattleCareerId={initialBattleCareerId}
            onCompleteBlitz={(score, correctCount) => {
              const xpEarned = Math.max(30, correctCount * 20);
              setFunState((prev) => ({
                ...prev,
                blitzBestScore: Math.max(prev.blitzBestScore, score),
                blitzGamesPlayed: prev.blitzGamesPlayed + 1,
                bonusXp: prev.bonusXp + xpEarned,
              }));
              logUserHistory(
                'quiz',
                `Completed 60s Skill Blitz (${score} pts · ${correctCount} correct)`,
                `Earned +${xpEarned} XP in the Career Arcade quiz sprint.`,
                'arcade'
              );
              celebrate(`Skill Blitz Complete: ${score} pts (+${xpEarned} XP)`);
            }}
            onRecordBattle={(names) => {
              setFunState((prev) => ({
                ...prev,
                battlesRun: prev.battlesRun + 1,
                bonusXp: prev.bonusXp + 20,
              }));
              logUserHistory(
                'battle',
                `Skill Battle: ${names.join(' vs ')}`,
                'Compared salary, demand, difficulty & work-life balance side-by-side.',
                'arcade'
              );
            }}
            onRecordWhatIf={(hybridTitle) => {
              setFunState((prev) => ({ ...prev, bonusXp: prev.bonusXp + 20 }));
              logUserHistory(
                'milestone',
                `What-If Combo: ${hybridTitle}`,
                'Generated a hybrid dream career path in the Time Machine.',
                'arcade'
              );
              celebrate(`Hybrid Career Unlocked: ${hybridTitle}!`);
            }}
          />
        )}

        {!isAnalyzing && activeView === 'history' && (
          <HistoryView
            language={language}
            entries={userHistory}
            onDeleteEntry={handleDeleteHistory}
            onClearCategory={handleClearHistory}
            onNavigate={(view) => setActiveView(view)}
          />
        )}

        {!isAnalyzing && activeView === 'intake' && (
          <IntakeScreen
            key={intakeRevision}
            initialIntake={intakeDraft}
            onSubmitIntake={handleSubmitIntake}
            isSubmitting={isAnalyzing}
          />
        )}

        {!isAnalyzing && viewsRequiringReport.has(activeView) && !report && (
          <div className="mx-auto max-w-3xl px-4 sm:px-6 py-12">
            <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
              <h2 className="font-display text-xl font-bold text-slate-900">
                Complete Quick Intake or load a Demo Workspace first
              </h2>
              <p className="text-sm text-slate-600">
                PRISM grounds every path, Skill Graph node, and Market Mirror citation in your skills and weekly study bandwidth.
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setActiveView('intake')}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Go to Quick Intake
                </button>
                <button
                  type="button"
                  onClick={() => handleLoadDemoWorkspace('demo-rohan')}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                >
                  Load B.Tech Demo
                </button>
              </div>
            </div>
          </div>
        )}

        {!isAnalyzing && activeView === 'analysis' && report && (
          <CareerAnalysisView
            report={report}
            progress={progress}
            pendingReroute={osState.pendingReroute}
            onToggleTask={handleToggleTask}
            onToggleTaskMissed={handleToggleTaskMissed}
            onToggleSkillBridged={handleToggleSkillBridged}
            onProposeReroute={(proposal) =>
              setOsState((prev) => ({ ...prev, pendingReroute: proposal }))
            }
            onApproveReroute={handleApproveReroute}
            onEditIntake={() => setActiveView('intake')}
            onNavigateView={(view) => setActiveView(view)}
          />
        )}

        {!isAnalyzing && activeView === 'skill-graph' && report && (
          <SkillGraphView
            report={report}
            progress={progress}
            osState={osState}
            onToggleSkillBridged={handleToggleSkillBridged}
            onNavigate={(view) => setActiveView(view)}
          />
        )}

        {!isAnalyzing && activeView === 'simulator' && (
          <SimulatorView
            report={report}
            osState={osState}
            initialStoryCareer={initialStoryCareer}
            onCompleteTestDrive={handleCompleteTestDrive}
            onSaveParentBrief={handleSaveParentBrief}
            onReadStory={(careerTitle) => {
              setFunState((prev) => ({
                ...prev,
                storiesRead: prev.storiesRead + 1,
                bonusXp: prev.bonusXp + 25,
              }));
              logUserHistory(
                'story',
                `Explored Day in the Life: ${careerTitle}`,
                'Read the morning-to-evening narrative career story simulation.',
                'simulator'
              );
              celebrate(`Day-in-Life Story Saved: ${careerTitle} (+25 XP)`);
            }}
          />
        )}

        {!isAnalyzing && activeView === 'proof' && (
          <ProofStudioView
            osState={osState}
            onAddProof={handleAddProof}
          />
        )}

        {!isAnalyzing && activeView === 'gap-ats' && (
          <GapAtsView
            report={report}
            progress={progress}
            osState={osState}
            onSaveJdAnalysis={handleSaveJdAnalysis}
            onInjectSprintToRoadmap={handleInjectSprintToRoadmap}
            onUpdateBulletStatus={handleUpdateBulletStatus}
            onResumeRoasted={(score, grade) => {
              setFunState((prev) => ({
                ...prev,
                resumesRoasted: prev.resumesRoasted + 1,
                bonusXp: prev.bonusXp + 40,
              }));
              logUserHistory(
                'roast',
                `Resume Roast & Boost · Grade ${grade} (${score}/100)`,
                'Generated friendly resume critique and boosted impact rewrite.',
                'gap-ats'
              );
              celebrate(`Resume Boosted! Grade ${grade} · ${score}/100 (+40 XP)`);
            }}
          />
        )}

        {!isAnalyzing && activeView === 'interview' && (
          <InterviewLabView
            report={report}
            osState={osState}
            onSaveSession={handleSaveInterviewSession}
            onBossBattleWon={(bossName, rank) => {
              setFunState((prev) => ({
                ...prev,
                bossBattlesWon: prev.bossBattlesWon + 1,
                bonusXp: prev.bonusXp + 80,
              }));
              logUserHistory(
                'milestone',
                `Defeated ${bossName} (Rank ${rank})`,
                'Cleared Boss Battle Interview Arena with STAR metrics.',
                'interview'
              );
              awardXp(0, `Boss Defeated: ${bossName} · Rank ${rank}!`);
            }}
          />
        )}

        {!isAnalyzing && activeView === 'market-mirror' && report && (
          <MarketMirrorView
            report={report}
            osState={osState}
            onBackToAnalysis={() => setActiveView('analysis')}
            onAddOpportunities={(items: OpportunityItem[]) =>
              setOsState((prev) => ({
                ...prev,
                opportunities: [...items, ...prev.opportunities].slice(0, 16),
              }))
            }
            onAddApplication={(card: ApplicationCard) => {
              setOsState((prev) => ({ ...prev, applications: [card, ...prev.applications] }));
              logActivity('Kanban', `Added "${card.title}" to Application Pipeline.`);
            }}
            onMoveApplication={(id: string, stage: KanbanStage) => {
              setOsState((prev) => ({
                ...prev,
                applications: prev.applications.map((a) => (a.id === id ? { ...a, stage } : a)),
              }));
            }}
            onDeleteApplication={(id: string) =>
              setOsState((prev) => ({
                ...prev,
                applications: prev.applications.filter((a) => a.id !== id),
              }))
            }
          />
        )}

        {!isAnalyzing && activeView === 'career-card' && report && (
          <CareerCardView
            report={report}
            progress={progress}
            osState={osState}
            onBackToAnalysis={() => setActiveView('analysis')}
          />
        )}
      </main>

      {/* Persistent Context-Aware PRISM Copilot */}
      <CareerCopilot
        open={copilotOpen}
        onToggle={setCopilotOpen}
        report={report}
        progress={progress}
        osState={osState}
        onAddMessages={(msgs: CopilotMessage[]) =>
          setOsState((prev) => ({
            ...prev,
            copilotMessages: [...prev.copilotMessages, ...msgs].slice(-24),
          }))
        }
      />

      {/* Floating Focus Mode Pomodoro + Ambient Soundscapes */}
      <FocusTimerWidget
        open={focusOpen}
        onClose={() => setFocusOpen(false)}
        onCompleteSprint={(minutes) => handleLogWeeklySprint(minutes)}
      />

      {/* Level-Up & Milestone Confetti Burst */}
      <ConfettiBurst triggerKey={confettiTrigger} toastText={confettiMessage} />

      <footer className="border-t border-slate-200 bg-white print:hidden">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6 py-4 pr-40 text-xs text-slate-500">
          <span>
            PRISM CareerOS v2.0 · Market-grounded career planning, executable skill verification, ROI modeling, and local-first privacy.
          </span>
          <PWAInstallButton variant="subtle" />
        </div>
      </footer>

      <OfflineIndicator />
    </div>
  );
}
