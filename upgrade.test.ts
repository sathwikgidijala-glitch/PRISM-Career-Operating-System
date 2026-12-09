import assert from 'node:assert/strict';
import test from 'node:test';
import { DEMO_WORKSPACES } from '../src/data/demoWorkspaces.ts';
import { buildGoogleCalendarUrl } from '../src/utils/calendarExport.ts';
import {
  analyzeInterviewDelivery,
  buildDeterministicReroute,
  computeReadinessBreakdown,
  createVerificationHash,
  formatInrLakhs,
  simulateCareerRoi,
} from '../src/utils/workspaceEngine.ts';
import {
  compileLocalJdGap,
  evaluateLocalInterviewAnswer,
  evaluateLocalVivaAnswer,
  generateLocalCareerReport,
  generateLocalInterviewQuestions,
  generateLocalParentBrief,
  runLocalCopilot,
  scanLocalOpportunities,
} from '../server/localCareerEngine.ts';
import { getThemeMeta, isValidThemeId, PRISM_THEMES } from '../src/utils/themes.ts';

test('computeReadinessBreakdown calculates bounded transparent 6-factor score', () => {
  const demo = DEMO_WORKSPACES['demo-rohan'];
  const breakdown = computeReadinessBreakdown(demo.report, demo.progress, demo.osState);
  assert.ok(breakdown.total >= 20 && breakdown.total <= 100);
  assert.equal(breakdown.direction.score, 15);
  assert.ok(breakdown.provenSkills.score >= 14);
});

test('buildDeterministicReroute reschedules slipped Day 30 tasks into Day 60 without dropping them', () => {
  const demo = DEMO_WORKSPACES['demo-rohan'];
  const proposal = buildDeterministicReroute(demo.report.roadmap, ['rohan-d30-t1'], 14);
  assert.equal(proposal.changes.length, 1);
  assert.equal(proposal.changes[0].fromPhase, 30);
  assert.equal(proposal.changes[0].toPhase, 60);
  assert.ok(proposal.updatedRoadmap[60].tasks.some((t) => t.id === 'rohan-d30-t1'));
  assert.ok(!proposal.updatedRoadmap[30].tasks.some((t) => t.id === 'rohan-d30-t1'));
});

test('analyzeInterviewDelivery detects WPM, filler words, and STAR elements', () => {
  const sample =
    'During my internship project I needed to fix slow queries so I designed a composite PostgreSQL index and reduced latency by 65% um basically.';
  const metrics = analyzeInterviewDelivery(sample, 12);
  assert.ok(metrics.wpm > 80);
  assert.equal(metrics.fillerCount, 2);
  assert.equal(metrics.starCoverage.situation, true);
  assert.equal(metrics.starCoverage.action, true);
  assert.equal(metrics.starCoverage.result, true);
});

test('simulateCareerRoi computes break-even year and 10-year net worth accurately', () => {
  const out = simulateCareerRoi({
    id: 'govt-btech',
    label: 'Govt B.Tech',
    color: '#2563eb',
    studyYears: 4,
    annualTuitionInr: 180000,
    scholarshipPct: 20,
    loanInterestPct: 8.5,
    startingSalaryInr: 1200000,
    annualGrowthPct: 14,
    annualLivingCostInr: 360000,
  });
  assert.equal(out.points.length, 10);
  assert.ok(out.breakEvenYear !== null && out.breakEvenYear >= 5 && out.breakEvenYear <= 8);
  assert.ok(out.tenYearNetWorthInr > 0);
  assert.ok(formatInrLakhs(1250000).includes('₹12.5 L'));
});

test('createVerificationHash and buildGoogleCalendarUrl produce valid formats', () => {
  const hash = createVerificationHash('rohan-typescript-92');
  assert.match(hash, /^PRISM-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}$/);
  const url = buildGoogleCalendarUrl({
    title: 'Smart India Hackathon',
    dateIso: '2026-12-30',
    details: 'Team submission',
  });
  assert.ok(url?.startsWith('https://calendar.google.com/calendar/render?'));
});

test('generateLocalCareerReport produces complete keyless CareerReport matching schema', () => {
  const report = generateLocalCareerReport({
    name: 'Sathwik',
    currentSkills: ['Python', 'TypeScript', 'SQL', 'React'],
    interests: ['Applied AI & LLMs', 'Product Engineering'],
    educationStage: 'undergraduate',
    weeklyHoursAvailable: 14,
    targetLocation: 'Hyderabad, India',
  });
  assert.ok(report.id.startsWith('prism-'));
  assert.equal(report.careerPaths.length, 3);
  assert.ok(report.matchScore >= 55 && report.matchScore <= 95);
  assert.ok(report.matchRationale.includes('Sathwik'));
  assert.ok(report.skillGaps.length >= 3);
  assert.equal(report.roadmap[30].dayHorizon, 30);
  assert.equal(report.roadmap[60].dayHorizon, 60);
  assert.equal(report.roadmap[90].dayHorizon, 90);
  assert.ok(report.citations.length >= 2);
  assert.equal(report.careerCard.resumeBullets.length, 3);
});

test('keyless modules cover JD gap, EN/HI/TE parent briefs, viva, interview, opportunities, and copilot', () => {
  const jd = compileLocalJdGap({
    jobDescription: 'Role: Applied AI Intern. Requirements: TypeScript, SQL, Docker, Vitest, REST API.',
    verifiedSkills: ['TypeScript'],
    selfReportedSkills: ['SQL'],
    completedDeliverables: ['REST API prototype'],
  });
  assert.ok(jd.hireabilityScore >= 22 && jd.hireabilityScore <= 96);
  assert.equal(jd.fourWeekSprint.length, 4);
  assert.ok(jd.matchedKeywords.some((k) => k.keyword === 'TypeScript' && k.status === 'verified'));

  const teBrief = generateLocalParentBrief({
    studentName: 'Ananya',
    careerTitle: 'Product & UX Designer',
    language: 'te',
    roiSummary: 'Break-even Year 6',
  });
  assert.equal(teBrief.language, 'te');
  assert.ok(teBrief.fearsAnswered.length >= 1);
  assert.ok(teBrief.howParentsCanHelp.length >= 2);

  const viva = evaluateLocalVivaAnswer({
    question: 'Explain error handling',
    fileRef: 'server.ts',
    codeSnippet: 'function parsePayload(raw) { if (!raw) throw new Error("empty"); }',
    answer: 'In parsePayload we explicitly validate empty inputs and throw a clear error because otherwise malformed requests cause unhandled crashes under latency spikes.',
  });
  assert.equal(viva.passed, true);
  assert.ok(viva.score >= 60);

  const qs = generateLocalInterviewQuestions({
    roleTitle: 'Applied AI Engineer',
    verifiedSkills: ['TypeScript', 'PostgreSQL'],
  });
  assert.equal(qs.length, 5);

  const ev = evaluateLocalInterviewAnswer({
    roleTitle: 'Applied AI Engineer',
    question: qs[0].question,
    answer: 'During my project I designed a PostgreSQL composite index and added automated tests which reduced API latency by 60% under load.',
    wpm: 132,
    fillerCount: 0,
  });
  assert.ok(ev.score >= 7);

  const opps = scanLocalOpportunities({
    roleTitle: 'Applied AI Engineer',
    educationStage: 'undergraduate',
    location: 'Hyderabad',
    skills: ['TypeScript'],
  });
  assert.ok(opps.length >= 3);

  const reply = runLocalCopilot({
    question: 'How do I raise my Readiness Score fastest?',
    contextSummary: 'Target Role: Applied AI Systems Engineer\nComposite Readiness: 74/100',
  });
  assert.ok(reply.includes('74/100'));
});

test('PRISM theme registry exposes light, dark, and vibrant color modes cleanly', () => {
  assert.equal(PRISM_THEMES.length, 6);
  assert.ok(PRISM_THEMES.some((t) => t.id === 'prism-light' && t.mode === 'light'));
  assert.ok(PRISM_THEMES.some((t) => t.id === 'midnight-dark' && t.mode === 'dark'));
  assert.equal(isValidThemeId('aurora-violet'), true);
  assert.equal(isValidThemeId('sunset-coral'), true);
  assert.equal(isValidThemeId('unknown-theme'), false);
  assert.equal(getThemeMeta('emerald-cyber').mode, 'dark');
});

test('Career Universe spans broad sectors, subjects, courses, certifications, and advice', () => {
  assert.ok(CAREER_UNIVERSE.length >= 20);
  assert.ok(ALL_SECTORS.length >= 10);
  assert.ok(ALL_SUBJECTS.includes('Physics'));
  assert.ok(ALL_SUBJECTS.includes('Zoology'));
  assert.ok(ALL_SUBJECTS.includes('Politics'));
  assert.ok(ALL_SUBJECTS.includes('Accounts'));

  const astro = searchCareerUniverse({ query: 'astronaut' });
  assert.ok(astro.length >= 1);
  assert.ok(astro[0].courses.length >= 2);
  assert.ok(astro[0].entranceExams.length >= 1);
  assert.ok(astro[0].mentorAdvice.length > 20);

  const bioJobs = searchCareerUniverse({ subject: 'Biology' });
  assert.ok(bioJobs.some((c) => /doctor|zoologist|scientist/i.test(c.title)));
});

test('Resume Roast & Boost, Day-in-Life Story, What-If Combo, DNA Card, and Gamification engines work keylessly', () => {
  const roast = roastAndBoostResume(SAMPLE_MESSY_RESUME, 'friendly');
  assert.ok(roast.score >= 10 && roast.score <= 100);
  assert.ok(roast.roastLines.length >= 2);
  assert.ok(roast.improvedResumeText.length > 50);

  const story = generateDayInLifeStory('Astronaut & Space Mission Specialist', 'Sathwik');
  assert.ok(story.chapters.length >= 4);
  assert.ok(story.biggestThrill.length > 10);

  const combo = generateWhatIfCombo('Space & Astronomy', 'Artificial Intelligence', 'india-metro', 5);
  assert.ok(combo.hybridTitle.length > 5);
  assert.ok(combo.projectedSalaryRange.includes('₹'));

  const demo = DEMO_WORKSPACES['demo-rohan'];
  const funState = {
    bonusXp: 120,
    streakDays: 5,
    lastActiveDate: '2026-12-04',
    weeklyGoalMinutes: 300,
    weeklyLoggedMinutes: 210,
    weeklyTasksTarget: 5,
    blitzBestScore: 420,
    blitzGamesPlayed: 2,
    resumesRoasted: 1,
    storiesRead: 2,
    battlesRun: 1,
    focusSessionsCompleted: 3,
    bossBattlesWon: 1,
  };
  const gam = computeGamification(demo.report, demo.progress, demo.osState, funState);
  assert.ok(gam.weeklyPct >= 70 && gam.weeklyPct <= 100);
  assert.ok(gam.totalXp > 200);
  assert.ok(gam.level >= 2);
  assert.ok(gam.badges.some((b) => b.unlocked));

  const dna = computeCareerArchetype(demo.report, demo.progress, demo.osState, gam.totalXp);
  assert.ok(dna.archetypeName.length > 3);
  assert.ok(dna.overallPower >= 50);
  assert.ok(dna.stats.logic > 0 && dna.stats.execution > 0);
  assert.ok(SKILL_BLITZ_QUESTIONS.length >= 12);
});

test('Regional i18n supports 9 Indian languages mapped by states', () => {
  assert.equal(REGIONAL_LANGUAGES.length, 9);
  for (const lang of REGIONAL_LANGUAGES) {
    assert.ok(lang.states.length > 2);
    assert.ok(t(lang.code, 'nav.dashboard').length > 0);
    assert.ok(t(lang.code, 'universe.title').length > 0);
  }
  assert.notEqual(t('hi', 'nav.dashboard'), t('en', 'nav.dashboard'));
  assert.notEqual(t('te', 'nav.dashboard'), t('en', 'nav.dashboard'));
  assert.notEqual(t('ta', 'nav.dashboard'), t('en', 'nav.dashboard'));
});
import {
  ALL_SECTORS,
  ALL_SUBJECTS,
  CAREER_UNIVERSE,
  searchCareerUniverse,
} from '../src/data/careerUniverse.ts';
import {
  computeCareerArchetype,
  computeGamification,
  generateDayInLifeStory,
  generateWhatIfCombo,
  roastAndBoostResume,
  SAMPLE_MESSY_RESUME,
  SKILL_BLITZ_QUESTIONS,
} from '../src/utils/funEngines.ts';
import { REGIONAL_LANGUAGES, t } from '../src/utils/i18n.ts';
