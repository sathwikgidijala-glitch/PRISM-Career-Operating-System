/**
 * Core data contracts for PRISM — AI Career Operating System v2.0.
 * Unifies intake, Gemini Search-grounded analysis, adaptive GPS roadmap,
 * interactive skill graph, career test-drive, ROI simulator, proof-of-work
 * verification, JD gap/ATS studio, voice-analytics interviews, opportunity
 * radar, application Kanban, approval queue, and context-aware copilot.
 */

export type EducationStage =
  | 'high-school'
  | 'undergraduate'
  | 'graduate'
  | 'bootcamp-or-self-taught'
  | 'early-career-professional'
  | 'career-switcher';

export type WorkspaceView =
  | 'dashboard'
  | 'intake'
  | 'analysis'
  | 'skill-graph'
  | 'simulator'
  | 'proof'
  | 'gap-ats'
  | 'interview'
  | 'market-mirror'
  | 'career-card'
  | 'universe'
  | 'arcade'
  | 'history';

export type LanguageCode = 'en' | 'hi' | 'te' | 'ta' | 'kn' | 'ml' | 'mr' | 'bn' | 'gu';

export type HistoryCategory =
  | 'search'
  | 'career-view'
  | 'battle'
  | 'quiz'
  | 'roast'
  | 'story'
  | 'focus'
  | 'milestone';

export interface UserHistoryEntry {
  id: string;
  timestamp: string;
  category: HistoryCategory;
  title: string;
  detail: string;
  targetView?: WorkspaceView;
}

export interface FunProgressState {
  bonusXp: number;
  streakDays: number;
  lastActiveDate: string; // YYYY-MM-DD
  weeklyGoalMinutes: number;
  weeklyLoggedMinutes: number;
  weeklyTasksTarget: number;
  blitzBestScore: number;
  blitzGamesPlayed: number;
  resumesRoasted: number;
  storiesRead: number;
  battlesRun: number;
  focusSessionsCompleted: number;
  bossBattlesWon: number;
}

export interface CareerIntake {
  name?: string;
  currentSkills: string[];
  interests: string[];
  educationStage: EducationStage;
  weeklyHoursAvailable: number;
  targetLocation?: string;
  careerGoalNote?: string;
}

export interface CareerPath {
  rank: number;
  title: string;
  roleCategory: string;
  fitScore: number; // 0-100
  whyItFits: string;
  marketDemandSignal: string;
  demandTrend: 'rising' | 'steady' | 'emerging';
  typicalCompensationRange?: string;
  coreSkillsRequired: string[];
  firstMilestone: string;
}

export type SkillPriority = 'critical' | 'high' | 'moderate';

export interface SkillGap {
  skill: string;
  category: 'technical' | 'domain' | 'soft-skill' | 'tooling';
  currentLevel: 'none' | 'beginner' | 'intermediate';
  targetLevel: 'intermediate' | 'advanced' | 'production-ready';
  priority: SkillPriority;
  reason: string;
  estimatedHoursToBridge: number;
}

export interface LearningResource {
  title: string;
  provider: string;
  type: 'course' | 'certification' | 'project' | 'documentation';
  url?: string;
  estimatedHours?: number;
  isFree?: boolean;
}

export interface RoadmapTask {
  id: string;
  title: string;
  description: string;
  estimatedHours: number;
  deliverable: string;
  dueDate?: string; // ISO YYYY-MM-DD
  source?: 'base' | 'jd-sprint' | 'reroute';
}

export interface RoadmapPhase {
  dayHorizon: 30 | 60 | 90;
  phaseTitle: string;
  objective: string;
  weeklyFocusHours: number;
  tasks: RoadmapTask[];
  recommendedResources: LearningResource[];
  milestoneDeliverable: string;
}

export interface CareerRoadmap {
  30: RoadmapPhase;
  60: RoadmapPhase;
  90: RoadmapPhase;
}

export interface MarketCitation {
  id: string;
  title: string;
  url: string;
  source: string;
  signalSummary: string;
  publishedOrObservedDate?: string;
  linkedPathTitle?: string;
}

export interface ShareableCareerCard {
  targetRole: string;
  headline: string;
  resumeBullets: [string, string, string];
  roadmapSummary: string;
  topVerifiedSkills: string[];
  matchScore: number;
}

export interface CareerReport {
  id: string;
  generatedAt: string;
  intakeSnapshot: CareerIntake;
  matchScore: number;
  matchRationale: string;
  careerPaths: CareerPath[];
  skillGaps: SkillGap[];
  roadmap: CareerRoadmap;
  citations: MarketCitation[];
  careerCard: ShareableCareerCard;
}

export interface CareerProgressState {
  reportId: string;
  completedTaskIds: string[];
  missedTaskIds?: string[];
  bridgedSkills: string[];
  lastUpdatedAt: string;
}

/* ─── Provenance & Proof-of-Work ────────────────────────────────────────── */

export type VerificationMethod = 'github-viva' | 'sandbox-code' | 'sandbox-case';

export interface VerifiedSkillProof {
  id: string;
  skill: string;
  level: number; // 0-100
  method: VerificationMethod;
  artifactTitle: string;
  artifactUrl?: string;
  evidenceSummary: string;
  score: number; // 0-100
  verifiedAt: string; // ISO timestamp
  verificationHash: string;
}

export interface GitHubRepoSummary {
  name: string;
  fullName: string;
  description: string;
  language: string;
  stars: number;
  updatedAt: string;
  htmlUrl: string;
}

export interface GitHubAuditResult {
  repoFullName: string;
  repoUrl: string;
  summary: string;
  detectedStack: string[];
  reviewedFiles: string[];
  skillsDetected: { skill: string; level: number; evidence: string }[];
  strengths: string[];
  improvements: string[];
  vivaQuestions: {
    id: string;
    skill: string;
    fileRef: string;
    codeSnippet: string;
    question: string;
  }[];
}

/* ─── Adaptive GPS Reroute ──────────────────────────────────────────────── */

export interface RerouteProposal {
  id: string;
  createdAt: string;
  rationale: string;
  missedTaskIds: string[];
  changes: {
    taskId: string;
    taskTitle: string;
    fromPhase: 30 | 60 | 90;
    toPhase: 30 | 60 | 90;
    oldDueDate: string;
    newDueDate: string;
    adjustedHours: number;
    note: string;
  }[];
  updatedRoadmap: CareerRoadmap;
}

/* ─── Career Test Drive & Simulator ─────────────────────────────────────── */

export interface TestDriveResult {
  id: string;
  roleTitle: string;
  completedAt: string;
  instinctScore: number; // 0-100
  verdict: 'strong' | 'promising' | 'explore-more';
  traits: {
    analytical: number;
    composure: number;
    empathy: number;
    systems: number;
    execution: number;
  };
  summary: string;
  strengths: string[];
  growthAreas: string[];
  realityCheck: string;
  nextWeekAction: string;
}

export interface ParentBriefResult {
  language: 'en' | 'hi' | 'te';
  careerTitle: string;
  headline: string;
  summary: string;
  financialSummary: string;
  jobSecurityNote: string;
  fearsAnswered: { concern: string; response: string }[];
  howParentsCanHelp: string[];
  honestRisks: string[];
  generatedAt: string;
}

/* ─── Dream Job JD Gap Compiler & ATS Diff ──────────────────────────────── */

export interface AtsBulletDiff {
  id: string;
  original: string;
  suggested: string;
  reason: string;
  groundedInVerifiedSkill: boolean;
  status: 'pending' | 'accepted' | 'rejected';
}

export interface JdGapAnalysis {
  id: string;
  createdAt: string;
  roleTitle: string;
  companyName: string;
  hireabilityScore: number; // 0-100
  atsKeywordScore: number; // 0-100
  verdict: string;
  matchedKeywords: { keyword: string; status: 'verified' | 'self-reported' }[];
  missingKeywords: { keyword: string; priority: SkillPriority; reason: string }[];
  fourWeekSprint: {
    week: number;
    focus: string;
    taskTitle: string;
    deliverable: string;
    estimatedHours: number;
  }[];
  bulletDiffs: AtsBulletDiff[];
  sprintInjected?: boolean;
}

/* ─── Voice-Analytics Mock Interview Lab ────────────────────────────────── */

export interface InterviewDeliveryMetrics {
  wordCount: number;
  durationSec: number;
  wpm: number;
  fillerCount: number;
  fillersFound: string[];
  starCoverage: {
    situation: boolean;
    task: boolean;
    action: boolean;
    result: boolean;
  };
}

export interface InterviewQuestionItem {
  id: string;
  type: 'technical' | 'behavioral' | 'resume-probe';
  question: string;
  focusSkill: string;
}

export interface InterviewAnswerEvaluation {
  questionId: string;
  question: string;
  answer: string;
  score: number; // 0-10
  whatWorked: string;
  makeItStronger: string;
  modelTemplate: string;
  delivery: InterviewDeliveryMetrics;
}

export interface InterviewSessionRecord {
  id: string;
  roleTitle: string;
  completedAt: string;
  averageScore: number; // 0-10
  averageWpm: number;
  totalFillers: number;
  evaluations: InterviewAnswerEvaluation[];
}

/* ─── Opportunity Radar & Application Kanban ────────────────────────────── */

export type OpportunityKind =
  | 'internship'
  | 'hackathon'
  | 'scholarship'
  | 'fellowship'
  | 'open-source'
  | 'competition';

export interface OpportunityItem {
  id: string;
  title: string;
  organization: string;
  kind: OpportunityKind;
  matchScore: number;
  deadline?: string; // ISO YYYY-MM-DD or 'Rolling'
  eligibilityNote: string;
  eligibilityWarning?: string;
  officialUrl: string;
  sourceType: 'live-search' | 'curated-verified';
  whyItMatches: string;
}

export type KanbanStage = 'saved' | 'applied' | 'assessment' | 'interview' | 'offer';

export interface ApplicationCard {
  id: string;
  title: string;
  organization: string;
  kind: OpportunityKind | 'job';
  stage: KanbanStage;
  deadline?: string;
  url?: string;
  notes?: string;
  createdAt: string;
  cramBrief?: string;
}

/* ─── Human-in-the-Loop Approval Queue & Copilot ────────────────────────── */

export interface AgentApprovalItem {
  id: string;
  agentName: 'Planner' | 'Scout' | 'Verifier' | 'Advocate';
  actionType: 'reroute' | 'opportunity' | 'sprint' | 'verification';
  title: string;
  rationale: string;
  status: 'pending' | 'approved' | 'dismissed';
  createdAt: string;
  payload?: Record<string, unknown>;
}

export interface CopilotMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  source: 'gemini' | 'local-context';
}

export interface ActivityLogEntry {
  id: string;
  timestamp: string;
  module: string;
  summary: string;
}

/* ─── Unified CareerOS State ────────────────────────────────────────────── */

export interface CareerOSState {
  activePersonaId: 'custom' | 'demo-ananya' | 'demo-rohan';
  verifiedProofs: VerifiedSkillProof[];
  testDrives: TestDriveResult[];
  jdAnalyses: JdGapAnalysis[];
  acceptedResumeBullets: string[];
  interviewSessions: InterviewSessionRecord[];
  opportunities: OpportunityItem[];
  applications: ApplicationCard[];
  approvals: AgentApprovalItem[];
  copilotMessages: CopilotMessage[];
  activityLog: ActivityLogEntry[];
  parentBriefs: ParentBriefResult[];
  pendingReroute: RerouteProposal | null;
}
