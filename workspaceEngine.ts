import type {
  CareerOSState,
  CareerProgressState,
  CareerReport,
  CareerRoadmap,
  InterviewDeliveryMetrics,
  RerouteProposal,
  RoadmapTask,
} from '../types/career';

export interface ReadinessBreakdown {
  total: number;
  direction: { score: number; max: number; note: string };
  provenSkills: { score: number; max: number; note: string };
  roadmapExecution: { score: number; max: number; note: string };
  jobFit: { score: number; max: number; note: string };
  interviewReadiness: { score: number; max: number; note: string };
  applications: { score: number; max: number; note: string };
}

/**
 * Deterministic 6-factor Career Readiness /100 calculator.
 * Intentionally transparent: separates real verified proof and execution from mere form completion.
 */
export function computeReadinessBreakdown(
  report: CareerReport | null,
  progress: CareerProgressState,
  os: CareerOSState
): ReadinessBreakdown {
  // 1. Direction (15 pts)
  const hasReport = Boolean(report && report.careerPaths.length > 0);
  const hasTestDrive = os.testDrives.length > 0;
  const directionScore = (hasReport ? 10 : 0) + (hasTestDrive ? 5 : 0);

  // 2. Proven Skills (25 pts) — verified proofs carry full weight; self-bridged skills cap at 6 pts
  const verifiedCount = os.verifiedProofs.length;
  const bridgedOnly = Math.max(0, progress.bridgedSkills.length - verifiedCount);
  const provenScore = Math.min(25, verifiedCount * 7 + Math.min(6, bridgedOnly * 2));

  // 3. Roadmap Execution (20 pts)
  const allTasks = report
    ? [...report.roadmap[30].tasks, ...report.roadmap[60].tasks, ...report.roadmap[90].tasks]
    : [];
  const completedCount = allTasks.filter((t) => progress.completedTaskIds.includes(t.id)).length;
  const roadmapScore =
    allTasks.length > 0 ? Math.round((completedCount / allTasks.length) * 20) : 0;

  // 4. Job Fit & ATS (15 pts)
  const bestJd = os.jdAnalyses.reduce((max, item) => Math.max(max, item.hireabilityScore), 0);
  const jobFitScore = os.jdAnalyses.length > 0 ? Math.round((bestJd / 100) * 15) : 0;

  // 5. Interview Readiness (15 pts)
  const bestInterview = os.interviewSessions.reduce(
    (max, item) => Math.max(max, item.averageScore),
    0
  );
  const interviewScore =
    os.interviewSessions.length > 0 ? Math.round((bestInterview / 10) * 15) : 0;

  // 6. Active Applications (10 pts)
  const activeApps = os.applications.filter((a) => a.stage !== 'saved').length;
  const savedApps = os.applications.length;
  const applicationsScore = Math.min(10, activeApps * 3 + Math.min(4, savedApps));

  const total = Math.min(
    100,
    directionScore +
      provenScore +
      roadmapScore +
      jobFitScore +
      interviewScore +
      applicationsScore
  );

  return {
    total,
    direction: {
      score: directionScore,
      max: 15,
      note: hasReport
        ? hasTestDrive
          ? 'Target path grounded + Test Drive completed'
          : 'Target path set (run a Test Drive for +5)'
        : 'Run Quick Intake or load a demo workspace',
    },
    provenSkills: {
      score: provenScore,
      max: 25,
      note: `${verifiedCount} verified via Proof Studio · ${progress.bridgedSkills.length} bridged`,
    },
    roadmapExecution: {
      score: roadmapScore,
      max: 20,
      note: `${completedCount}/${allTasks.length} roadmap deliverables shipped`,
    },
    jobFit: {
      score: jobFitScore,
      max: 15,
      note:
        os.jdAnalyses.length > 0
          ? `Best JD Hireability: ${bestJd}/100`
          : 'Analyze a target JD in Gap & ATS Studio',
    },
    interviewReadiness: {
      score: interviewScore,
      max: 15,
      note:
        os.interviewSessions.length > 0
          ? `Best Mock Interview: ${bestInterview.toFixed(1)}/10`
          : 'Complete a voice/text session in Interview Lab',
    },
    applications: {
      score: applicationsScore,
      max: 10,
      note: `${activeApps} submitted · ${savedApps} tracked in Kanban`,
    },
  };
}

/**
 * Computes deterministic due dates across 30/60/90 phases when missing.
 */
export function ensureRoadmapDueDates(roadmap: CareerRoadmap, baseIso?: string): CareerRoadmap {
  const start = baseIso ? new Date(baseIso) : new Date();
  const baseMs = Number.isNaN(start.getTime()) ? Date.now() : start.getTime();

  const assignPhase = (horizon: 30 | 60 | 90) => {
    const phase = roadmap[horizon];
    const windowStartDay = horizon === 30 ? 4 : horizon === 60 ? 35 : 65;
    const step = Math.max(4, Math.floor(24 / Math.max(1, phase.tasks.length)));
    return {
      ...phase,
      tasks: phase.tasks.map((task, idx) => {
        if (task.dueDate) return task;
        const due = new Date(baseMs + (windowStartDay + idx * step) * 86400000);
        return {
          ...task,
          dueDate: due.toISOString().slice(0, 10),
        };
      }),
    };
  };

  return {
    30: assignPhase(30),
    60: assignPhase(60),
    90: assignPhase(90),
  };
}

/**
 * Deterministic GPS rerouting fallback (also used offline or in demo mode).
 * Shifts missed tasks forward into the next realistic weekly capacity window
 * while keeping total workload bounded by weeklyHoursAvailable.
 */
export function buildDeterministicReroute(
  roadmap: CareerRoadmap,
  missedTaskIds: string[],
  weeklyHours: number
): RerouteProposal {
  const dated = ensureRoadmapDueDates(roadmap);
  const missedSet = new Set(missedTaskIds);
  const nextRoadmap: CareerRoadmap = {
    30: { ...dated[30], tasks: [...dated[30].tasks] },
    60: { ...dated[60], tasks: [...dated[60].tasks] },
    90: { ...dated[90], tasks: [...dated[90].tasks] },
  };
  const changes: RerouteProposal['changes'] = [];
  const today = new Date();

  const horizons: (30 | 60 | 90)[] = [30, 60, 90];
  let shiftIndex = 0;

  for (const h of horizons) {
    const remaining: RoadmapTask[] = [];
    for (const task of nextRoadmap[h].tasks) {
      if (!missedSet.has(task.id)) {
        remaining.push(task);
        continue;
      }
      missedSet.delete(task.id);
      shiftIndex += 1;
      const targetPhase: 30 | 60 | 90 = h === 30 ? 60 : 90;
      const oldDue = task.dueDate || today.toISOString().slice(0, 10);
      const offsetDays = Math.max(7, Math.ceil((task.estimatedHours / Math.max(3, weeklyHours)) * 7) + shiftIndex * 5);
      const newDate = new Date(today.getTime() + offsetDays * 86400000).toISOString().slice(0, 10);
      const adjustedHours = Math.max(2, Math.min(task.estimatedHours, Math.round(weeklyHours * 0.75)));

      const updatedTask: RoadmapTask = {
        ...task,
        dueDate: newDate,
        estimatedHours: adjustedHours,
        source: 'reroute',
      };

      if (targetPhase === h) {
        remaining.push(updatedTask);
      } else {
        nextRoadmap[targetPhase].tasks = [updatedTask, ...nextRoadmap[targetPhase].tasks];
      }

      changes.push({
        taskId: task.id,
        taskTitle: task.title,
        fromPhase: h,
        toPhase: targetPhase,
        oldDueDate: oldDue,
        newDueDate: newDate,
        adjustedHours,
        note: `Rescheduled within your ${weeklyHours}h/week pace with scoped ${adjustedHours}h recovery block.`,
      });
    }
    nextRoadmap[h].tasks = remaining;
  }

  return {
    id: `reroute-${Date.now()}`,
    createdAt: new Date().toISOString(),
    rationale: `Detected ${changes.length} slipped milestone(s). Rebalanced workload around your ${weeklyHours} hr/week bandwidth without dropping any core portfolio deliverable.`,
    missedTaskIds,
    changes,
    updatedRoadmap: nextRoadmap,
  };
}

/**
 * Generates a tamper-evident short verification digest for Proof-of-Work receipts.
 */
export function createVerificationHash(seed: string): string {
  let h1 = 0xdeadbeef ^ seed.length;
  let h2 = 0x41c6ce57 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    const ch = seed.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  const hex = (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16).toUpperCase().padStart(12, '0');
  return `PRISM-${hex.slice(0, 4)}-${hex.slice(4, 8)}-${hex.slice(8, 12)}`;
}

/**
 * Analyzes spoken/typed mock interview answer for pace (WPM), filler words, and STAR coverage.
 */
const FILLER_PATTERNS = ['um', 'uh', 'like', 'basically', 'actually', 'literally', 'you know', 'sort of', 'kind of'];

export function analyzeInterviewDelivery(answer: string, durationSec: number): InterviewDeliveryMetrics {
  const cleaned = answer.trim();
  const words = cleaned ? cleaned.split(/\s+/).filter(Boolean) : [];
  const wordCount = words.length;
  const safeDuration = Math.max(5, Math.round(durationSec || wordCount / 2.2));
  const wpm = Math.round((wordCount / safeDuration) * 60);

  const lower = cleaned.toLowerCase();
  const fillersFound: string[] = [];
  let fillerCount = 0;
  for (const filler of FILLER_PATTERNS) {
    const regex = new RegExp(`\\b${filler.replace(' ', '\\s+')}\\b`, 'gi');
    const matches = lower.match(regex);
    if (matches && matches.length > 0) {
      fillerCount += matches.length;
      fillersFound.push(`${filler} (${matches.length})`);
    }
  }

  const starCoverage = {
    situation: /\b(when|during|in my|at|project|team|context|problem|faced|college|hackathon|internship)\b/i.test(lower),
    task: /\b(goal|needed to|responsible|task|objective|challenge|requirement|assigned|aimed)\b/i.test(lower),
    action: /\b(built|designed|implemented|wrote|refactored|analyzed|created|led|debugged|optimized|used|deployed)\b/i.test(lower),
    result: /\b(\d+%|reduced|improved|increased|shipped|faster|won|passed|saved|latency|users|accuracy|score)\b/i.test(lower),
  };

  return {
    wordCount,
    durationSec: safeDuration,
    wpm,
    fillerCount,
    fillersFound,
    starCoverage,
  };
}

/* ─── Quantitative 10-Year Career Financial ROI Engine ──────────────────── */

export interface RoiPathInput {
  id: string;
  label: string;
  color: string;
  studyYears: number;
  annualTuitionInr: number; // INR lakhs/year -> stored in INR
  scholarshipPct: number; // 0-100
  loanInterestPct: number; // annual %
  startingSalaryInr: number; // annual CTC in INR
  annualGrowthPct: number; // % salary growth/year
  annualLivingCostInr: number; // annual expenses in INR
}

export interface RoiYearPoint {
  year: number;
  cumulativeNetInr: number;
  annualIncomeInr: number;
}

export interface RoiSimulationOutput {
  pathId: string;
  label: string;
  color: string;
  totalEducationOutlayInr: number;
  breakEvenYear: number | null;
  tenYearNetWorthInr: number;
  year10SalaryInr: number;
  points: RoiYearPoint[];
}

export function simulateCareerRoi(input: RoiPathInput, horizonYears = 10): RoiSimulationOutput {
  const netAnnualTuition = input.annualTuitionInr * (1 - Math.min(100, Math.max(0, input.scholarshipPct)) / 100);
  const totalEducationOutlayInr = Math.round(netAnnualTuition * input.studyYears);

  let cumulativeNet = 0;
  let loanBalance = 0;
  let breakEvenYear: number | null = null;
  let currentSalary = input.startingSalaryInr;
  const points: RoiYearPoint[] = [];

  for (let year = 1; year <= horizonYears; year++) {
    let annualIncome = 0;
    if (year <= input.studyYears) {
      const yearCost = netAnnualTuition + input.annualLivingCostInr * 0.45;
      loanBalance = loanBalance * (1 + input.loanInterestPct / 100) + netAnnualTuition;
      cumulativeNet -= yearCost;
    } else {
      const workYearIndex = year - input.studyYears - 1;
      currentSalary = input.startingSalaryInr * Math.pow(1 + input.annualGrowthPct / 100, workYearIndex);
      annualIncome = currentSalary;
      // Simplified progressive tax + living cost + loan repayment
      const postTax = annualIncome * 0.88;
      const loanPayment = loanBalance > 0 ? Math.min(loanBalance * (1 + input.loanInterestPct / 100), postTax * 0.25) : 0;
      loanBalance = Math.max(0, loanBalance * (1 + input.loanInterestPct / 100) - loanPayment);
      const netSavings = postTax - input.annualLivingCostInr - loanPayment;
      cumulativeNet += netSavings;
      if (breakEvenYear === null && cumulativeNet >= 0) {
        breakEvenYear = year;
      }
    }

    points.push({
      year,
      cumulativeNetInr: Math.round(cumulativeNet),
      annualIncomeInr: Math.round(annualIncome),
    });
  }

  return {
    pathId: input.id,
    label: input.label,
    color: input.color,
    totalEducationOutlayInr,
    breakEvenYear,
    tenYearNetWorthInr: points[points.length - 1]?.cumulativeNetInr ?? 0,
    year10SalaryInr: points[points.length - 1]?.annualIncomeInr ?? 0,
    points,
  };
}

export function formatInrLakhs(amountInr: number): string {
  const abs = Math.abs(amountInr);
  const sign = amountInr < 0 ? '-' : '';
  if (abs >= 10000000) {
    return `${sign}₹${(abs / 10000000).toFixed(2)} Cr`;
  }
  return `${sign}₹${(abs / 100000).toFixed(1)} L`;
}
