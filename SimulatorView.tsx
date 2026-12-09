import { useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  Clock,
  Compass,
  Copy,
  Languages,
  Play,
  Printer,
  RotateCcw,
  Sparkles,
  TrendingUp,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type {
  CareerOSState,
  CareerReport,
  ParentBriefResult,
  TestDriveResult,
} from '../types/career';
import {
  formatInrLakhs,
  simulateCareerRoi,
  type RoiPathInput,
} from '../utils/workspaceEngine';
import { CAREER_UNIVERSE } from '../data/careerUniverse';
import { generateDayInLifeStory } from '../utils/funEngines';

interface SimulatorViewProps {
  report: CareerReport | null;
  osState: CareerOSState;
  initialStoryCareer?: string | null;
  onCompleteTestDrive: (result: TestDriveResult) => void;
  onSaveParentBrief: (brief: ParentBriefResult) => void;
  onReadStory?: (careerTitle: string) => void;
}

type SimTab = 'day-story' | 'test-drive' | 'roi' | 'parent-brief';

/* ─── Built-in Interactive 3-Round Career Test Drives ───────────────────── */

interface TestDriveScenario {
  id: string;
  roleTitle: string;
  setting: string;
  tagline: string;
  rounds: {
    situation: string;
    choices: {
      label: string;
      reaction: string;
      deltas: { analytical: number; composure: number; empathy: number; systems: number; execution: number };
    }[];
  }[];
  realityCheck: string;
  nextWeekAction: string;
}

const TEST_DRIVE_SCENARIOS: TestDriveScenario[] = [
  {
    id: 'ai-engineer',
    roleTitle: 'Applied AI Systems Engineer',
    setting: 'Bengaluru FinTech Startup · 10:15 AM Release Day',
    tagline: 'Handle a live LLM JSON outage and latency spike before a board demo.',
    rounds: [
      {
        situation:
          'Your career-advisor AI endpoint starts returning malformed JSON for 18% of users 90 minutes before an investor demo. The PM asks you to "just rewrite the prompt quickly." What do you do first?',
        choices: [
          {
            label: 'Inspect failing payloads & HTTP status logs to isolate whether it is a quota, model, or schema issue.',
            reaction: 'Smart diagnostic instinct—logs reveal a strict schema truncation under load, not a prompt tone bug.',
            deltas: { analytical: 32, composure: 30, empathy: 20, systems: 34, execution: 28 },
          },
          {
            label: 'Add a deterministic JSON parser fallback + switch traffic to a faster Flash model immediately.',
            reaction: 'Error rate drops from 18% to 1.2% in 10 minutes, though you still need root-cause telemetry afterward.',
            deltas: { analytical: 26, composure: 28, empathy: 22, systems: 30, execution: 35 },
          },
          {
            label: 'Tweak the prompt wording repeatedly until the sample test passes locally.',
            reaction: 'Local tests pass once, but production users still hit intermittent 502s under real traffic.',
            deltas: { analytical: 14, composure: 16, empathy: 18, systems: 12, execution: 20 },
          },
        ],
      },
      {
        situation:
          'Users now get valid responses, but p95 latency jumped to 9.4 seconds because Google Search grounding runs sequentially. How do you protect UX?',
        choices: [
          {
            label: 'Cache stable market lookups for 5 minutes and show transparent stage-by-stage progress in the UI.',
            reaction: 'Median latency drops by 60% and user drop-off falls sharply without sacrificing live grounding honesty.',
            deltas: { analytical: 30, composure: 28, empathy: 30, systems: 34, execution: 30 },
          },
          {
            label: 'Remove live grounding entirely so every request completes in 1.8 seconds.',
            reaction: 'Speed improves, but answers start citing outdated 2023 salary ranges—stakeholders notice immediately.',
            deltas: { analytical: 18, composure: 22, empathy: 16, systems: 18, execution: 26 },
          },
          {
            label: 'Increase client timeout to 2 minutes and keep the spinner running.',
            reaction: 'Mobile users abandon the screen after 15 seconds thinking the app froze.',
            deltas: { analytical: 14, composure: 18, empathy: 10, systems: 14, execution: 16 },
          },
        ],
      },
      {
        situation:
          'Post-demo, the CTO asks how to prevent this from happening next sprint. What is your proposal?',
        choices: [
          {
            label: 'Build a 30-case automated eval suite checking schema validity, latency, and citation accuracy in CI.',
            reaction: 'Strong engineering leadership—turning an outage into permanent automated guardrails.',
            deltas: { analytical: 32, composure: 30, empathy: 26, systems: 34, execution: 32 },
          },
          {
            label: 'Manually test 3 prompts before every Friday deployment.',
            reaction: 'Helpful short-term habit, but manual checks miss edge cases as the app grows.',
            deltas: { analytical: 18, composure: 22, empathy: 20, systems: 16, execution: 22 },
          },
          {
            label: 'Blame the third-party model provider and tell the team nothing can be done.',
            reaction: 'Engineering teams expect resilience around unreliable external APIs, not excuses.',
            deltas: { analytical: 10, composure: 12, empathy: 10, systems: 10, execution: 12 },
          },
        ],
      },
    ],
    realityCheck: '70% of real Applied AI engineering is evaluation harnesses, schema guardrails, latency budgets, and error handling—not model training.',
    nextWeekAction: 'Add automated API contract tests and latency logging to your primary portfolio repository.',
  },
  {
    id: 'healthtech-ux',
    roleTitle: 'HealthTech UX & Product Designer',
    setting: 'Hyderabad Clinic Network · Outpatient Redesign',
    tagline: 'Fix a hospital appointment app where elderly patients miss lab prep instructions.',
    rounds: [
      {
        situation:
          '42% of patients over age 55 arrive for fasting blood tests without fasting because they missed the instruction inside the app. Leadership wants a brighter red popup. What do you do?',
        choices: [
          {
            label: 'Shadow 5 patients and receptionists at the clinic desk to see where comprehension actually breaks.',
            reaction: 'You discover patients rely on Telugu/Hindi family WhatsApp forwards—the tiny English modal was dismissed unread.',
            deltas: { analytical: 28, composure: 30, empathy: 36, systems: 28, execution: 28 },
          },
          {
            label: 'Redesign the confirmation screen with clear icons, bold fasting hours, and a bilingual checklist.',
            reaction: 'Strong immediate visual clarity—still worth validating with real elderly users before shipping.',
            deltas: { analytical: 24, composure: 26, empathy: 28, systems: 24, execution: 32 },
          },
          {
            label: 'Add a louder red alert popup as requested so the ticket closes today.',
            reaction: 'Patients tap "OK" reflexively to close popups—missed fasting rates barely budge.',
            deltas: { analytical: 12, composure: 18, empathy: 12, systems: 14, execution: 22 },
          },
        ],
      },
      {
        situation:
          'Engineering tells you they only have 4 days before release and cannot build a full audio assistant yet. How do you scope the solution?',
        choices: [
          {
            label: 'Ship a high-contrast bilingual appointment card + 1-tap WhatsApp family share button now; queue voice reminders for v2.',
            reaction: 'Engineers love the crisp scope and families immediately start sharing the prep card.',
            deltas: { analytical: 30, composure: 30, empathy: 32, systems: 32, execution: 34 },
          },
          {
            label: 'Insist on delaying the whole release by 3 weeks until the ideal voice prototype is built.',
            reaction: 'Patients wait 3 extra weeks with the broken flow while tension rises with engineering.',
            deltas: { analytical: 18, composure: 16, empathy: 24, systems: 18, execution: 14 },
          },
          {
            label: 'Hand off a 12-screen Figma file without explaining priorities.',
            reaction: 'Developers guess which pieces matter most and cut the most helpful checklist item.',
            deltas: { analytical: 14, composure: 18, empathy: 16, systems: 14, execution: 16 },
          },
        ],
      },
      {
        situation:
          'Two weeks post-launch, how do you prove your redesign worked to hospital leadership?',
        choices: [
          {
            label: 'Track rescheduled fasting-test rate before vs. after and pair the drop with 3 patient quotes.',
            reaction: 'Combining hard clinic metrics with human evidence wins executive buy-in for v2.',
            deltas: { analytical: 32, composure: 30, empathy: 30, systems: 30, execution: 32 },
          },
          {
            label: 'Show screenshots of the cleaner UI typography in a slide deck.',
            reaction: 'Looks polished, but leadership asks whether actual clinic delays decreased.',
            deltas: { analytical: 16, composure: 22, empathy: 18, systems: 16, execution: 20 },
          },
          {
            label: 'Move straight to the next feature without checking outcomes.',
            reaction: 'Without measuring results, you miss a small font contrast bug on budget Android phones.',
            deltas: { analytical: 10, composure: 16, empathy: 12, systems: 12, execution: 16 },
          },
        ],
      },
    ],
    realityCheck: 'Great UX design is 60% field research, constraint negotiation with engineers, and outcome measurement—not just pretty screens.',
    nextWeekAction: 'Interview 3 real users about an everyday Indian app friction point and draft a 3-screen Figma fix.',
  },
  {
    id: 'er-doctor',
    roleTitle: 'Emergency Medicine Physician',
    setting: 'Hyderabad Teaching Hospital · 1:40 AM Night Shift',
    tagline: 'Triage competing high-stakes cases under fatigue and family pressure.',
    rounds: [
      {
        situation:
          'Three patients arrive within 4 minutes: a 62-year-old sweating with chest heaviness, a 9-year-old with a forearm fracture crying loudly, and a 28-year-old with mild fever whose relatives demand immediate priority. Who do you stabilize first?',
        choices: [
          {
            label: 'Immediate ECG & vitals for the 62-year-old chest-pain patient while delegating pediatric pain control to triage nurse.',
            reaction: 'Textbook life-over-limb triage—you catch an early STEMI within the golden window.',
            deltas: { analytical: 34, composure: 34, empathy: 28, systems: 32, execution: 34 },
          },
          {
            label: 'Examine the loudest demanding family first to calm the waiting room.',
            reaction: 'A 7-minute delay on acute chest pain creates dangerous cardiac risk.',
            deltas: { analytical: 12, composure: 14, empathy: 18, systems: 12, execution: 16 },
          },
          {
            label: 'Treat the crying child’s arm first because the injury is clearly visible.',
            reaction: 'Compassionate instinct, but silent cardiac emergencies always outrank non-life-threatening fractures.',
            deltas: { analytical: 18, composure: 22, empathy: 28, systems: 18, execution: 22 },
          },
        ],
      },
      {
        situation:
          'The chest-pain patient’s son is panicking in Telugu and asks why surgery isn’t starting immediately. You have 45 seconds before the cath lab calls back.',
        choices: [
          {
            label: 'Speak calmly in plain language: explain the ECG finding, the exact next 15-minute step, and who is watching his father.',
            reaction: 'Clear empathy lowers family panic immediately and speeds up consent without delaying care.',
            deltas: { analytical: 26, composure: 34, empathy: 36, systems: 28, execution: 30 },
          },
          {
            label: 'Recite full cardiology jargon so he sees you are thorough.',
            reaction: 'Technical terms overwhelm an anxious family and trigger more frantic questions.',
            deltas: { analytical: 22, composure: 20, empathy: 14, systems: 18, execution: 20 },
          },
          {
            label: 'Tell security to move him outside until morning.',
            reaction: 'Escalates distrust and delays critical medical history about his father’s medications.',
            deltas: { analytical: 12, composure: 14, empathy: 8, systems: 12, execution: 16 },
          },
        ],
      },
      {
        situation:
          'At 6:30 AM handover after 12 exhausting hours, you notice a pending lab electrolyte report for an admitted patient. What do you do?',
        choices: [
          {
            label: 'Flag it explicitly in structured SBAR handover to the incoming doctor and document follow-up owner.',
            reaction: 'Zero-drop patient safety discipline—the hallmark of dependable clinical teams.',
            deltas: { analytical: 30, composure: 32, empathy: 28, systems: 34, execution: 32 },
          },
          {
            label: 'Assume the day shift will spot it in the portal eventually.',
            reaction: 'Unflagged handovers are a leading cause of preventable hospital delays.',
            deltas: { analytical: 12, composure: 16, empathy: 14, systems: 10, execution: 14 },
          },
          {
            label: 'Stay 3 extra hours alone without telling the incoming team.',
            reaction: 'Dedicated, but solo heroics cause burnout and hide system gaps.',
            deltas: { analytical: 20, composure: 18, empathy: 24, systems: 16, execution: 22 },
          },
        ],
      },
    ],
    realityCheck: 'Medicine requires 5.5 years of MBBS + 3 years of PG residency, intense night shifts, and steady emotional composure under pressure.',
    nextWeekAction: 'Compare the 10-year MBBS vs. HealthTech/Bioinformatics timeline in the Financial ROI Simulator tab.',
  },
];

/* ─── Quantitative 10-Year Financial ROI Presets ────────────────────────── */

const DEFAULT_ROI_PATHS: RoiPathInput[] = [
  {
    id: 'govt-btech',
    label: 'Govt B.Tech / IIT / NIT (MPC)',
    color: '#2563eb',
    studyYears: 4,
    annualTuitionInr: 180000,
    scholarshipPct: 15,
    loanInterestPct: 8.5,
    startingSalaryInr: 1200000,
    annualGrowthPct: 14,
    annualLivingCostInr: 360000,
  },
  {
    id: 'pvt-btech',
    label: 'Private B.Tech + Coaching',
    color: '#d97706',
    studyYears: 4,
    annualTuitionInr: 450000,
    scholarshipPct: 0,
    loanInterestPct: 10.5,
    startingSalaryInr: 750000,
    annualGrowthPct: 12,
    annualLivingCostInr: 360000,
  },
  {
    id: 'poly-lateral',
    label: 'Polytechnic Diploma + Early Entry / B.Des',
    color: '#059669',
    studyYears: 3,
    annualTuitionInr: 90000,
    scholarshipPct: 20,
    loanInterestPct: 8.0,
    startingSalaryInr: 650000,
    annualGrowthPct: 15,
    annualLivingCostInr: 300000,
  },
];

export function SimulatorView({
  report,
  osState,
  initialStoryCareer,
  onCompleteTestDrive,
  onSaveParentBrief,
  onReadStory,
}: SimulatorViewProps) {
  const [activeTab, setActiveTab] = useState<SimTab>('day-story');
  const [storyCareer, setStoryCareer] = useState<string>(
    () => initialStoryCareer || report?.careerPaths[0]?.title || CAREER_UNIVERSE[0].title
  );
  const activeStory = useMemo(
    () => generateDayInLifeStory(storyCareer, report?.intakeSnapshot.name),
    [storyCareer, report?.intakeSnapshot.name]
  );

  // Test drive state
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>(TEST_DRIVE_SCENARIOS[0].id);
  const [roundIdx, setRoundIdx] = useState<number>(-1); // -1 = overview
  const [lastReaction, setLastReaction] = useState<string | null>(null);
  const [accumulatedTraits, setAccumulatedTraits] = useState({
    analytical: 0,
    composure: 0,
    empathy: 0,
    systems: 0,
    execution: 0,
  });
  const [latestDriveResult, setLatestDriveResult] = useState<TestDriveResult | null>(
    osState.testDrives[0] ?? null
  );

  // ROI Simulator state
  const [roiPaths, setRoiPaths] = useState<RoiPathInput[]>(DEFAULT_ROI_PATHS);
  const [editingPathIdx, setEditingPathIdx] = useState<number>(0);

  // Parent Brief state
  const [briefLang, setBriefLang] = useState<'en' | 'hi' | 'te'>('te');
  const [parentConcern, setParentConcern] = useState(
    'Will this career give stable income and recover college tuition cost safely?'
  );
  const [briefLoading, setBriefLoading] = useState(false);
  const [activeBrief, setActiveBrief] = useState<ParentBriefResult | null>(
    osState.parentBriefs[0] ?? null
  );
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [copiedBrief, setCopiedBrief] = useState(false);

  const scenario = useMemo(
    () => TEST_DRIVE_SCENARIOS.find((s) => s.id === selectedScenarioId) ?? TEST_DRIVE_SCENARIOS[0],
    [selectedScenarioId]
  );

  const roiOutputs = useMemo(() => roiPaths.map((p) => simulateCareerRoi(p, 10)), [roiPaths]);

  const startDrive = (id: string) => {
    setSelectedScenarioId(id);
    setRoundIdx(0);
    setLastReaction(null);
    setAccumulatedTraits({ analytical: 0, composure: 0, empathy: 0, systems: 0, execution: 0 });
  };

  const handleDriveChoice = (choiceIdx: number) => {
    const choice = scenario.rounds[roundIdx]?.choices[choiceIdx];
    if (!choice) return;
    const nextTraits = {
      analytical: Math.min(99, accumulatedTraits.analytical + choice.deltas.analytical),
      composure: Math.min(99, accumulatedTraits.composure + choice.deltas.composure),
      empathy: Math.min(99, accumulatedTraits.empathy + choice.deltas.empathy),
      systems: Math.min(99, accumulatedTraits.systems + choice.deltas.systems),
      execution: Math.min(99, accumulatedTraits.execution + choice.deltas.execution),
    };
    setAccumulatedTraits(nextTraits);
    setLastReaction(choice.reaction);

    if (roundIdx + 1 >= scenario.rounds.length) {
      const avg = Math.round(
        (nextTraits.analytical +
          nextTraits.composure +
          nextTraits.empathy +
          nextTraits.systems +
          nextTraits.execution) /
          5
      );
      const result: TestDriveResult = {
        id: `td-${Date.now()}`,
        roleTitle: scenario.roleTitle,
        completedAt: new Date().toISOString(),
        instinctScore: avg,
        verdict: avg >= 78 ? 'strong' : avg >= 60 ? 'promising' : 'explore-more',
        traits: nextTraits,
        summary: `Completed all 3 live decision rounds in ${scenario.setting}. ${choice.reaction}`,
        strengths: [
          nextTraits.systems >= 75 ? 'Strong systems-level prioritization under constraints' : 'Clear bias toward action',
          nextTraits.empathy >= 75 ? 'High stakeholder & user empathy' : 'Practical diagnostic mindset',
        ],
        growthAreas: [
          nextTraits.analytical < 75
            ? 'Verify root-cause data before jumping to quick fixes'
            : 'Document post-decision metrics to strengthen leadership impact',
        ],
        realityCheck: scenario.realityCheck,
        nextWeekAction: scenario.nextWeekAction,
      };
      setLatestDriveResult(result);
      onCompleteTestDrive(result);
      setRoundIdx(-1);
    } else {
      setRoundIdx(roundIdx + 1);
    }
  };

  const updateRoiField = (field: keyof RoiPathInput, value: number) => {
    setRoiPaths((prev) =>
      prev.map((item, idx) => (idx === editingPathIdx ? { ...item, [field]: value } : item))
    );
  };

  const buildFallbackParentBrief = (): ParentBriefResult => {
    const topRole = report?.careerPaths[0]?.title || roiPaths[0].label;
    const primaryRoi = roiOutputs[0];
    const student = report?.intakeSnapshot.name || 'your child';
    const roiLine = `${primaryRoi.label}: Education outlay ${formatInrLakhs(primaryRoi.totalEducationOutlayInr)}, break-even in Year ${primaryRoi.breakEvenYear ?? '7+'}, projected 10-year net savings ${formatInrLakhs(primaryRoi.tenYearNetWorthInr)}.`;

    if (briefLang === 'te') {
      return {
        language: 'te',
        careerTitle: topRole,
        headline: `అమ్మా, నాన్న — ${student} కోసం ${topRole} కెరీర్ మార్గదర్శి`,
        summary: `${topRole} అనేది కేవలం ఆసక్తి మాత్రమే కాదు—నేటి మార్కెట్‌లో స్పష్టమైన ఉద్యోగ అవకాశాలు మరియు స్థిరమైన వృద్ధి ఉన్న రంగం.`,
        financialSummary: `ఆర్థిక అంచనా (${roiLine}). స్కాలర్‌షిప్‌లు మరియు ప్రణాళికాబద్ధమైన ఖర్చుతో విద్యా రుణం త్వరగా తీర్చుకోవచ్చు.`,
        jobSecurityNote: 'హైదరాబాద్, బెంగళూరు మరియు గ్లోబల్ కంపెనీలలో నైపుణ్యం (Verified Proof of Work) ఉన్న విద్యార్థులకు నిరంతర డిమాండ్ ఉంది.',
        fearsAnswered: [
          {
            concern: parentConcern,
            response: 'ఈ మార్గంలో నిజమైన ప్రాజెక్ట్‌లు మరియు పరీక్షించిన స్కిల్స్ ద్వారా మొదటి ఉద్యోగం పొందడం సులభమవుతుంది.',
          },
        ],
        howParentsCanHelp: [
          'ప్రతి వారం కేవలం చదువు మార్కులే కాకుండా నిర్మించిన ప్రాజెక్ట్‌లను కూడా ప్రోత్సహించండి.',
          'అధికారిక స్కాలర్‌షిప్ మరియు ఎంట్రన్స్ తేదీలను కలిసి పరిశీలించండి.',
        ],
        honestRisks: [
          'కేవలం డిగ్రీ సర్టిఫికేట్ సరిపోదు—క్రమం తప్పకుండా ప్రాక్టికల్ ప్రాజెక్ట్‌లు పూర్తి చేయాలి.',
        ],
        generatedAt: new Date().toISOString(),
      };
    }

    if (briefLang === 'hi') {
      return {
        language: 'hi',
        careerTitle: topRole,
        headline: `माता-पिता के लिए सरल मार्गदर्शिका — ${student} और ${topRole}`,
        summary: `${topRole} एक आधुनिक और सुरक्षित करियर विकल्प है जहाँ सही कौशल और सत्यापित प्रोजेक्ट्स से मजबूत शुरुआत मिलती है।`,
        financialSummary: `वित्तीय अनुमान (${roiLine})। छात्रवृत्ति और सही कॉलेज चयन से शिक्षा लागत जल्दी वापस मिल सकती है।`,
        jobSecurityNote: 'भारत के प्रमुख टेक और प्रोडक्ट हब (हैदराबाद, बेंगलुरु, पुणे, एनसीआर) में प्रैक्टिकल कौशल वाले उम्मीदवारों की निरंतर मांग है।',
        fearsAnswered: [
          {
            concern: parentConcern,
            response: 'सत्यापित स्किल बैज और चरणबद्ध 90-दिन के रोडमैप से अनिश्चितता कम होती है और करियर दिशा स्पष्ट रहती है।',
          },
        ],
        howParentsCanHelp: [
          'बच्चे के साप्ताहिक अध्ययन समय और प्रोजेक्ट निर्माण में शांत सहयोग दें।',
          'सरकारी छात्रवृत्ति और आधिकारिक परीक्षा तिथियों की समय पर जाँच करें।',
        ],
        honestRisks: [
          'केवल डिग्री पर्याप्त नहीं है—नियमित अभ्यास और वास्तविक पोर्टफोलियो आवश्यक है।',
        ],
        generatedAt: new Date().toISOString(),
      };
    }

    return {
      language: 'en',
      careerTitle: topRole,
      headline: `Parent Career Brief — ${student}’s Path into ${topRole}`,
      summary: `${topRole} combines ${student}’s demonstrated strengths with active employer hiring demand and a structured 90-day skill roadmap.`,
      financialSummary: roiLine,
      jobSecurityNote:
        'Hiring teams prioritize verifiable portfolio deliverables alongside degrees, giving disciplined students strong job mobility and salary progression.',
      fearsAnswered: [
        {
          concern: parentConcern,
          response:
            'PRISM pairs transparent cost/break-even modeling with verified proof-of-work checkpoints so progress is visible every 30 days.',
        },
      ],
      howParentsCanHelp: [
        'Encourage consistent weekly project time alongside board/semester exams.',
        'Review official scholarship and entrance portals together rather than relying on hearsay.',
      ],
      honestRisks: [
        'Skipping practical portfolio execution or relying only on certificates weakens placement odds.',
      ],
      generatedAt: new Date().toISOString(),
    };
  };

  const handleGenerateBrief = async () => {
    setBriefLoading(true);
    const topRole = report?.careerPaths[0]?.title || roiPaths[0].label;
    const roiSummary = roiOutputs
      .map(
        (o) =>
          `${o.label}: outlay ${formatInrLakhs(o.totalEducationOutlayInr)}, break-even Yr ${o.breakEvenYear ?? '7+'}, 10-yr net ${formatInrLakhs(o.tenYearNetWorthInr)}`
      )
      .join(' | ');

    try {
      const resp = await fetch('/api/parent-brief', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          studentName: report?.intakeSnapshot.name || 'Student',
          careerTitle: topRole,
          language: briefLang,
          parentConcern,
          roiSummary,
        }),
      });
      const data = (await resp.json()) as { brief?: ParentBriefResult };
      const finalBrief = resp.ok && data.brief ? data.brief : buildFallbackParentBrief();
      setActiveBrief(finalBrief);
      onSaveParentBrief(finalBrief);
    } catch {
      const fallback = buildFallbackParentBrief();
      setActiveBrief(fallback);
      onSaveParentBrief(fallback);
    } finally {
      setBriefLoading(false);
    }
  };

  const toggleSpeakBrief = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || !activeBrief) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    const text = [
      activeBrief.headline,
      activeBrief.summary,
      activeBrief.financialSummary,
      activeBrief.jobSecurityNote,
    ].join('. ');
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = activeBrief.language === 'te' ? 'te-IN' : activeBrief.language === 'hi' ? 'hi-IN' : 'en-IN';
    utter.onend = () => setIsSpeaking(false);
    utter.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utter);
    setIsSpeaking(true);
  };

  // SVG Chart scaling for 10-Year ROI
  const allNetValues = roiOutputs.flatMap((o) => o.points.map((p) => p.cumulativeNetInr));
  const minVal = Math.min(-500000, ...allNetValues);
  const maxVal = Math.max(1500000, ...allNetValues);
  const range = Math.max(1, maxVal - minVal);
  const chartW = 680;
  const chartH = 270;
  const padL = 68;
  const padR = 24;
  const padT = 22;
  const padB = 34;
  const mapX = (year: number) => padL + ((year - 1) / 9) * (chartW - padL - padR);
  const mapY = (val: number) => chartH - padB - ((val - minVal) / range) * (chartH - padT - padB);
  const zeroY = mapY(0);

  const selectedRoiInput = roiPaths[editingPathIdx];

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
            <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
            Decision & Financial Intelligence
          </span>
          <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Career Test Drive, 10-Year ROI & Parent Brief
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Try real day-on-the-job decisions, model exact ₹ education ROI & break-even curves, and brief parents in English, Hindi, or Telugu.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1">
          {(
            [
              { id: 'day-story', label: 'Day in the Life Story', icon: BookOpen },
              { id: 'test-drive', label: '3-Min Test Drive', icon: Compass },
              { id: 'roi', label: '10-Yr Financial ROI', icon: TrendingUp },
              { id: 'parent-brief', label: 'Parent Brief (EN/HI/TE)', icon: Languages },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                  activeTab === t.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 0: Day in the Life Narrative Story Simulator */}
      {activeTab === 'day-story' && (
        <section className="space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-50 border border-purple-200 px-2.5 py-0.5 text-[11px] font-bold text-purple-700">
                <BookOpen className="h-3.5 w-3.5" />
                Interactive Career Story Simulator
              </span>
              <h2 className="font-display text-xl font-bold text-slate-900">
                A Day in the Life: {activeStory.careerTitle}
              </h2>
              <p className="text-xs text-slate-500">
                Setting: <strong>{activeStory.setting}</strong> · Sector: {activeStory.sector}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={storyCareer}
                onChange={(e) => {
                  setStoryCareer(e.target.value);
                  onReadStory?.(e.target.value);
                }}
                aria-label="Choose a career for Day in the Life Story"
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900"
              >
                {report?.careerPaths.map((p) => (
                  <option key={p.title} value={p.title}>
                    Recommended: {p.title}
                  </option>
                ))}
                {CAREER_UNIVERSE.map((c) => (
                  <option key={c.id} value={c.title}>
                    {c.title} ({c.sector})
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => onReadStory?.(activeStory.careerTitle)}
                className="prism-cta rounded-xl px-3.5 py-2 text-xs font-bold text-white"
              >
                Save Story (+25 XP)
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {activeStory.chapters.map((ch) => (
              <div
                key={ch.time}
                className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col sm:flex-row gap-4"
              >
                <div className="sm:w-36 shrink-0 space-y-1">
                  <span className="inline-flex items-center gap-1 font-mono-tabular rounded-lg bg-blue-50 border border-blue-200 px-2.5 py-1 text-xs font-bold text-blue-700">
                    <Clock className="h-3 w-3" />
                    {ch.time}
                  </span>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 pt-1">
                    {ch.phase}
                  </p>
                </div>
                <div className="flex-1 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-base font-bold text-slate-900">{ch.title}</h3>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-semibold text-slate-700">
                      Tool: {ch.toolOrArtifact}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{ch.narrative}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
              <p className="text-xs font-bold text-emerald-800">Biggest Daily Thrill</p>
              <p className="mt-1 text-xs text-slate-700 leading-relaxed">{activeStory.biggestThrill}</p>
            </div>
            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
              <p className="text-xs font-bold text-amber-800">Honest Reality Check</p>
              <p className="mt-1 text-xs text-slate-700 leading-relaxed">{activeStory.honestReality}</p>
            </div>
          </div>
        </section>
      )}

      {/* TAB 1: 3-Minute Career Test Drive */}
      {activeTab === 'test-drive' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {TEST_DRIVE_SCENARIOS.map((item) => {
              const completed = osState.testDrives.find((d) => d.roleTitle === item.roleTitle);
              const active = selectedScenarioId === item.id;
              return (
                <div
                  key={item.id}
                  className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 bg-white ${
                    active ? 'border-blue-500 ring-1 ring-blue-100' : 'border-slate-200'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wide text-blue-700">
                        3-Round Simulation
                      </span>
                      {completed && (
                        <span className="font-mono-tabular rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                          {completed.instinctScore}/100
                        </span>
                      )}
                    </div>
                    <h2 className="font-display text-base font-bold text-slate-900">
                      {item.roleTitle}
                    </h2>
                    <p className="text-xs font-medium text-slate-500">{item.setting}</p>
                    <p className="text-xs text-slate-600 leading-relaxed">{item.tagline}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => startDrive(item.id)}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 transition-colors"
                  >
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    {completed ? 'Replay Test Drive' : 'Start 3-Min Test Drive'}
                  </button>
                </div>
              );
            })}
          </div>

          {roundIdx >= 0 && scenario.rounds[roundIdx] && (
            <section className="rounded-2xl border-2 border-blue-200 bg-white p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono-tabular text-xs font-bold text-blue-700">
                    ROUND {roundIdx + 1} OF {scenario.rounds.length} · {scenario.roleTitle.toUpperCase()}
                  </span>
                  <p className="text-xs text-slate-500 mt-0.5">{scenario.setting}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setRoundIdx(-1)}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-900"
                >
                  Exit Simulation
                </button>
              </div>

              {lastReaction && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-900">
                  <strong>Outcome of your last choice:</strong> {lastReaction}
                </div>
              )}

              <p className="text-sm sm:text-base font-medium leading-relaxed text-slate-900">
                {scenario.rounds[roundIdx].situation}
              </p>

              <div className="space-y-2.5">
                {scenario.rounds[roundIdx].choices.map((ch, idx) => (
                  <button
                    key={ch.label}
                    type="button"
                    onClick={() => handleDriveChoice(idx)}
                    className="w-full text-left rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs sm:text-sm font-medium text-slate-800 hover:border-blue-400 hover:bg-blue-50/50 transition-colors"
                  >
                    <span className="font-mono-tabular mr-2 font-bold text-blue-700">
                      {String.fromCharCode(65 + idx)}.
                    </span>
                    {ch.label}
                  </button>
                ))}
              </div>
            </section>
          )}

          {latestDriveResult && roundIdx < 0 && (
            <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold uppercase text-emerald-800">
                    Test Drive Complete · {latestDriveResult.verdict} fit
                  </span>
                  <h2 className="mt-2 font-display text-xl font-bold text-slate-900">
                    {latestDriveResult.roleTitle} — Instinct Profile
                  </h2>
                  <p className="mt-1 text-xs text-slate-600 max-w-2xl">{latestDriveResult.summary}</p>
                </div>
                <div className="text-right">
                  <div className="font-mono-tabular text-3xl font-bold text-blue-600">
                    {latestDriveResult.instinctScore}
                    <span className="text-sm text-slate-400">/100</span>
                  </div>
                  <div className="text-[11px] text-slate-500">Decision Instinct Score</div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {(Object.entries(latestDriveResult.traits) as [string, number][]).map(([k, v]) => (
                  <div key={k} className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="capitalize font-semibold text-slate-700">{k}</span>
                      <span className="font-mono-tabular font-bold text-slate-900">{v}</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
                      <div className="h-full rounded-full bg-blue-600" style={{ width: `${v}%` }} />
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4">
                  <p className="font-bold text-amber-900">Honest Reality Check</p>
                  <p className="mt-1 text-amber-900/90 leading-relaxed">{latestDriveResult.realityCheck}</p>
                </div>
                <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-4">
                  <p className="font-bold text-blue-900">Recommended Next-Week Action</p>
                  <p className="mt-1 text-blue-900/90 leading-relaxed">{latestDriveResult.nextWeekAction}</p>
                </div>
              </div>
            </section>
          )}
        </div>
      )}

      {/* TAB 2: Interactive 10-Year Financial & Education ROI Simulator */}
      {activeTab === 'roi' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Sliders Control Panel */}
            <section className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-slate-900">
                  Adjust Education & Salary Assumptions
                </h2>
                <button
                  type="button"
                  onClick={() => setRoiPaths(DEFAULT_ROI_PATHS)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-900"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  Reset
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {roiPaths.map((p, idx) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setEditingPathIdx(idx)}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                      editingPathIdx === idx
                        ? 'border-blue-600 bg-blue-50 text-blue-800'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span
                      className="mr-1.5 inline-block h-2 w-2 rounded-full"
                      style={{ backgroundColor: p.color }}
                    />
                    {p.label.split(' ')[0]} {p.label.split(' ')[1]}
                  </button>
                ))}
              </div>

              <div className="space-y-3.5 pt-1 text-xs">
                <label className="block space-y-1">
                  <div className="flex justify-between">
                    <span className="font-semibold text-slate-700">Annual Tuition & Coaching</span>
                    <span className="font-mono-tabular font-bold text-slate-900">
                      {formatInrLakhs(selectedRoiInput.annualTuitionInr)} / yr
                    </span>
                  </div>
                  <input
                    type="range"
                    min={50000}
                    max={1200000}
                    step={25000}
                    value={selectedRoiInput.annualTuitionInr}
                    onChange={(e) => updateRoiField('annualTuitionInr', Number(e.target.value))}
                    className="w-full accent-blue-600"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between">
                    <span className="font-semibold text-slate-700">Study Duration (Before Full-Time CTC)</span>
                    <span className="font-mono-tabular font-bold text-slate-900">
                      {selectedRoiInput.studyYears} years
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={7}
                    step={1}
                    value={selectedRoiInput.studyYears}
                    onChange={(e) => updateRoiField('studyYears', Number(e.target.value))}
                    className="w-full accent-blue-600"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between">
                    <span className="font-semibold text-slate-700">Scholarship / Fee Waiver</span>
                    <span className="font-mono-tabular font-bold text-emerald-700">
                      {selectedRoiInput.scholarshipPct}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={selectedRoiInput.scholarshipPct}
                    onChange={(e) => updateRoiField('scholarshipPct', Number(e.target.value))}
                    className="w-full accent-emerald-600"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between">
                    <span className="font-semibold text-slate-700">Starting Annual CTC</span>
                    <span className="font-mono-tabular font-bold text-slate-900">
                      {formatInrLakhs(selectedRoiInput.startingSalaryInr)} / yr
                    </span>
                  </div>
                  <input
                    type="range"
                    min={300000}
                    max={2500000}
                    step={50000}
                    value={selectedRoiInput.startingSalaryInr}
                    onChange={(e) => updateRoiField('startingSalaryInr', Number(e.target.value))}
                    className="w-full accent-blue-600"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between">
                    <span className="font-semibold text-slate-700">Expected Annual Salary Growth</span>
                    <span className="font-mono-tabular font-bold text-slate-900">
                      {selectedRoiInput.annualGrowthPct}% / yr
                    </span>
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={25}
                    step={1}
                    value={selectedRoiInput.annualGrowthPct}
                    onChange={(e) => updateRoiField('annualGrowthPct', Number(e.target.value))}
                    className="w-full accent-blue-600"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between">
                    <span className="font-semibold text-slate-700">Education Loan Interest Rate</span>
                    <span className="font-mono-tabular font-bold text-slate-900">
                      {selectedRoiInput.loanInterestPct}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={14}
                    step={0.5}
                    value={selectedRoiInput.loanInterestPct}
                    onChange={(e) => updateRoiField('loanInterestPct', Number(e.target.value))}
                    className="w-full accent-amber-600"
                  />
                </label>
              </div>
            </section>

            {/* Live SVG 10-Year Net Wealth Curve */}
            <section className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
              <div>
                <h2 className="font-display text-base font-bold text-slate-900">
                  10-Year Cumulative Net Worth & Break-Even Curve (INR)
                </h2>
                <p className="text-xs text-slate-500">
                  Accounts for net tuition, loan interest, living expenses, and post-tax savings progression.
                </p>
              </div>

              <div className="overflow-x-auto">
                <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full min-w-[480px]" role="img" aria-label="10-Year Career Financial ROI Chart">
                  {/* Horizontal gridlines */}
                  {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
                    const val = minVal + frac * range;
                    const y = mapY(val);
                    return (
                      <g key={frac}>
                        <line x1={padL} y1={y} x2={chartW - padR} y2={y} stroke="#e2e8f0" strokeWidth="1" />
                        <text x={padL - 8} y={y + 4} textAnchor="end" fill="#64748b" fontSize="10">
                          {formatInrLakhs(val)}
                        </text>
                      </g>
                    );
                  })}

                  {/* Break-even zero line */}
                  <line
                    x1={padL}
                    y1={zeroY}
                    x2={chartW - padR}
                    y2={zeroY}
                    stroke="#0f172a"
                    strokeWidth="1.2"
                    strokeDasharray="4 4"
                  />
                  <text x={chartW - padR} y={zeroY - 5} textAnchor="end" fill="#0f172a" fontSize="9" fontWeight="700">
                    ₹0 Break-Even
                  </text>

                  {/* X-axis year labels */}
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((yr) => (
                    <text key={yr} x={mapX(yr)} y={chartH - 10} textAnchor="middle" fill="#64748b" fontSize="10">
                      Yr {yr}
                    </text>
                  ))}

                  {/* Curves */}
                  {roiOutputs.map((out) => {
                    const d = out.points
                      .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${mapX(pt.year)} ${mapY(pt.cumulativeNetInr)}`)
                      .join(' ');
                    const last = out.points[out.points.length - 1];
                    return (
                      <g key={out.pathId}>
                        <path d={d} fill="none" stroke={out.color} strokeWidth="3" strokeLinecap="round" />
                        {last && (
                          <circle cx={mapX(last.year)} cy={mapY(last.cumulativeNetInr)} r="4.5" fill={out.color} />
                        )}
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Comparison Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {roiOutputs.map((out) => (
                  <div key={out.pathId} className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-1 text-xs">
                    <div className="flex items-center gap-1.5 font-semibold text-slate-900">
                      <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: out.color }} />
                      <span className="truncate">{out.label}</span>
                    </div>
                    <p className="text-slate-600">
                      Outlay: <strong className="font-mono-tabular text-slate-900">{formatInrLakhs(out.totalEducationOutlayInr)}</strong>
                    </p>
                    <p className="text-slate-600">
                      Break-Even: <strong className="font-mono-tabular text-blue-700">{out.breakEvenYear ? `Year ${out.breakEvenYear}` : '> 10 yrs'}</strong>
                    </p>
                    <p className="text-slate-600">
                      Yr-10 Net: <strong className="font-mono-tabular text-emerald-700">{formatInrLakhs(out.tenYearNetWorthInr)}</strong>
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}

      {/* TAB 3: Multilingual Parent Brief (EN / HI / TE + Read-Aloud) */}
      {activeTab === 'parent-brief' && (
        <div className="space-y-5">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Multilingual Parent Brief (Backed by ROI Numbers)
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  Answers parents’ real concerns calmly in English, हिन्दी, or తెలుగు—with built-in audio read-aloud and printable view.
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                {(
                  [
                    { id: 'en', label: 'English' },
                    { id: 'hi', label: 'हिन्दी' },
                    { id: 'te', label: 'తెలుగు' },
                  ] as const
                ).map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => setBriefLang(l.id)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                      briefLang === l.id
                        ? 'border-blue-600 bg-blue-50 text-blue-800'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={parentConcern}
                onChange={(e) => setParentConcern(e.target.value)}
                placeholder="Optional: Parent’s specific concern (e.g., Is Design as safe as Engineering?)"
                className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
              />
              <button
                type="button"
                disabled={briefLoading}
                onClick={handleGenerateBrief}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50 shrink-0"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                {briefLoading ? 'Generating Brief…' : 'Generate Parent Brief'}
              </button>
            </div>
          </section>

          {activeBrief && (
            <article className="print-sheet rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-blue-700 uppercase">
                    Parent Brief · {activeBrief.language.toUpperCase()}
                  </span>
                  <h3 className="mt-2 font-display text-xl font-bold text-slate-900">
                    {activeBrief.headline}
                  </h3>
                </div>
                <div className="flex flex-wrap items-center gap-2 no-print">
                  <button
                    type="button"
                    onClick={toggleSpeakBrief}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100"
                  >
                    {isSpeaking ? <VolumeX className="h-3.5 w-3.5 text-rose-600" /> : <Volume2 className="h-3.5 w-3.5 text-blue-600" />}
                    {isSpeaking ? 'Stop Audio' : 'Read Aloud'}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      const text = `${activeBrief.headline}\n\n${activeBrief.summary}\n\n${activeBrief.financialSummary}\n\n${activeBrief.jobSecurityNote}`;
                      await navigator.clipboard.writeText(text).catch(() => {});
                      setCopiedBrief(true);
                      setTimeout(() => setCopiedBrief(false), 1800);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                  >
                    {copiedBrief ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedBrief ? 'Copied' : 'Copy'}
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                  >
                    <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                    Print / PDF
                  </button>
                </div>
              </div>

              <p className="text-sm leading-relaxed text-slate-800">{activeBrief.summary}</p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 space-y-1">
                  <p className="font-bold text-emerald-900">Financial & ROI Picture</p>
                  <p className="text-emerald-950 leading-relaxed">{activeBrief.financialSummary}</p>
                </div>
                <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-4 space-y-1">
                  <p className="font-bold text-blue-900">Job Market Stability</p>
                  <p className="text-blue-950 leading-relaxed">{activeBrief.jobSecurityNote}</p>
                </div>
              </div>

              {activeBrief.fearsAnswered.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wide text-slate-500">
                    Questions Answered Honestly
                  </h4>
                  {activeBrief.fearsAnswered.map((f, i) => (
                    <div key={i} className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs space-y-1">
                      <p className="font-semibold text-slate-900">Q: {f.concern}</p>
                      <p className="text-slate-700 leading-relaxed">{f.response}</p>
                    </div>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="space-y-1.5">
                  <h4 className="font-bold text-slate-900">How Parents Can Support</h4>
                  <ul className="list-disc pl-4 space-y-1 text-slate-700">
                    {activeBrief.howParentsCanHelp.map((tip, i) => (
                      <li key={i}>{tip}</li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-1.5">
                  <h4 className="font-bold text-slate-900">Honest Risks to Watch</h4>
                  <ul className="list-disc pl-4 space-y-1 text-slate-700">
                    {activeBrief.honestRisks.map((risk, i) => (
                      <li key={i}>{risk}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </article>
          )}
        </div>
      )}
    </div>
  );
}
