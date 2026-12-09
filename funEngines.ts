import { CAREER_UNIVERSE } from '../data/careerUniverse';
import type {
  CareerOSState,
  CareerProgressState,
  CareerReport,
  FunProgressState,
} from '../types/career';

/* ─── 1. Resume Roast & Boost Engine ────────────────────────────────────── */

export type RoastTone = 'friendly' | 'brutal' | 'hype';

export interface ResumeRoastResult {
  score: number;
  grade: 'S' | 'A' | 'B' | 'C' | 'D';
  headline: string;
  roastLines: { label: string; issue: string; fix: string; severity: 'high' | 'medium' | 'win' }[];
  buzzwordsCaught: string[];
  metricsFound: number;
  improvedSummary: string;
  improvedBullets: string[];
  improvedResumeText: string;
}

const CLICHE_BUZZWORDS = [
  'hardworking',
  'team player',
  'passionate',
  'self-motivated',
  'go-getter',
  'synergy',
  'detail-oriented',
  'think outside the box',
  'fast learner',
  'results-driven',
  'responsible for',
  'helped with',
  'worked on',
];

const WEAK_VERBS = ['worked on', 'helped', 'did', 'made', 'assisted', 'handled', 'responsible for', 'participated'];

const STRONG_ACTION_VERBS = [
  'Engineered',
  'Architected',
  'Spearheaded',
  'Accelerated',
  'Streamlined',
  'Delivered',
  'Analyzed',
  'Designed',
];

export const SAMPLE_MESSY_RESUME = `Rohan Sharma — Computer Science Student
Summary: Hardworking, passionate, self-motivated team player and fast learner looking for a challenging job where I can use my skills and grow.
Experience & Projects:
- Worked on a college website using HTML, CSS and React.
- Helped with database management and SQL queries for student portal.
- Responsible for making a Python script for data analysis.
- Participated in hackathon and made a chatbot app.
Skills: Python, React, SQL, Excel, Teamwork, Leadership, Communication`;

export function roastAndBoostResume(rawText: string, tone: RoastTone = 'friendly'): ResumeRoastResult {
  const cleaned = rawText.trim();
  const lines = cleaned
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean);
  const lower = cleaned.toLowerCase();

  const buzzwordsCaught = CLICHE_BUZZWORDS.filter((b) => lower.includes(b));
  const weakVerbsFound = WEAK_VERBS.filter((v) => lower.includes(v));
  const metricMatches = cleaned.match(/\b\d+(?:\.\d+)?(?:\s?%|x|\+|ms|s|k|m|cr|lakh|users|hrs|hours|projects)\b/gi) ?? [];
  const metricsFound = metricMatches.length;
  const hasLinks = /(github\.com|linkedin\.com|https?:\/\/|portfolio)/i.test(cleaned);
  const wordCount = cleaned.split(/\s+/).filter(Boolean).length;

  let score = 58;
  score += Math.min(20, metricsFound * 6);
  score += hasLinks ? 8 : -5;
  score -= Math.min(20, buzzwordsCaught.length * 4);
  score -= Math.min(14, weakVerbsFound.length * 3);
  if (wordCount < 45) score -= 12;
  if (wordCount >= 90 && wordCount <= 550) score += 8;
  score = Math.max(24, Math.min(97, Math.round(score)));

  const grade: ResumeRoastResult['grade'] =
    score >= 88 ? 'S' : score >= 76 ? 'A' : score >= 62 ? 'B' : score >= 48 ? 'C' : 'D';

  const tonePrefix =
    tone === 'brutal'
      ? 'Recruiter Reality Check:'
      : tone === 'hype'
        ? 'Coach Hype Note:'
        : 'Friendly Critique:';

  const headline =
    score >= 82
      ? `${tonePrefix} Strong foundation with crisp proof — a few sharper numbers will make this interview-ready.`
      : score >= 60
        ? `${tonePrefix} Solid raw material hiding behind generic phrasing. Swap vague duties for measurable outcomes.`
        : `${tonePrefix} Right now this reads like a template every 2nd applicant submits — let’s inject proof, verbs, and metrics!`;

  const roastLines: ResumeRoastResult['roastLines'] = [];

  if (buzzwordsCaught.length > 0) {
    roastLines.push({
      label: 'Buzzword Overload',
      severity: 'high',
      issue:
        tone === 'brutal'
          ? `Caught "${buzzwordsCaught.slice(0, 4).join('", "')}" — recruiters skim past clichés in 1.5 seconds flat.`
          : `Phrases like "${buzzwordsCaught.slice(0, 3).join('", "')}" tell rather than prove. Anyone can claim them.`,
      fix: 'Delete every generic adjective and replace with one shipped project, tool, or measurable result.',
    });
  } else {
    roastLines.push({
      label: 'Zero Fluff Clichés',
      severity: 'win',
      issue: 'Clean phrasing — you avoided generic filler words like "hardworking team player".',
      fix: 'Keep every sentence anchored to real deliverables and technical/domain artifacts.',
    });
  }

  if (metricsFound < 2) {
    roastLines.push({
      label: 'Missing Quantified Impact',
      severity: 'high',
      issue:
        tone === 'brutal'
          ? `Only ${metricsFound} hard number(s) found. Without %, speed, scale, or count, your work looks unmeasured.`
          : `You only included ${metricsFound} metric(s). Numbers make achievements 3x easier for ATS and humans to trust.`,
      fix: 'Add honest scope metrics: users served, latency reduced, hours saved, accuracy %, dataset size, or team size.',
    });
  } else {
    roastLines.push({
      label: 'Evidence-Backed Metrics',
      severity: 'win',
      issue: `Great job including ${metricsFound} concrete numbers (${metricMatches.slice(0, 3).join(', ')}).`,
      fix: 'Front-load your strongest metric within the first 10 words of your top two bullets.',
    });
  }

  if (weakVerbsFound.length > 0) {
    roastLines.push({
      label: 'Passive Bullet Openers',
      severity: 'medium',
      issue: `Openers like "${weakVerbsFound.slice(0, 3).join('", "')}" shrink your ownership and make you sound like a bystander.`,
      fix: 'Lead bullets with crisp ownership verbs: Engineered, Designed, Automated, Analyzed, Launched, or Audited.',
    });
  }

  if (!hasLinks) {
    roastLines.push({
      label: 'Missing Proof Links',
      severity: 'medium',
      issue: 'No GitHub, live demo, Behance, or portfolio URL detected.',
      fix: 'Add at least 1 clickable proof link right under your header so reviewers can verify your work in 10 seconds.',
    });
  }

  // Extract raw bullet-like lines to transform into boosted versions
  const candidateBullets = lines
    .filter((l) => /^[-•*]\s+/.test(l) || (l.length > 28 && !/^(summary|skills|education|experience)/i.test(l)))
    .slice(0, 4);

  const sourceBullets =
    candidateBullets.length >= 2
      ? candidateBullets
      : [
          'Built a project application using modern tools and team collaboration.',
          'Analyzed datasets and prepared structured reports for decision-making.',
          'Presented prototype outcomes and resolved edge-case bugs prior to launch.',
        ];

  const improvedBullets = sourceBullets.map((line, idx) => {
    let body = line.replace(/^[-•*]\s*/, '');
    for (const weak of WEAK_VERBS) {
      const re = new RegExp(`^${weak}\\s+`, 'i');
      body = body.replace(re, '');
    }
    body = body.replace(/\.$/, '');
    const verb = STRONG_ACTION_VERBS[idx % STRONG_ACTION_VERBS.length];
    const hasNum = /\d/.test(body);
    const metricTail = hasNum
      ? 'with documented test coverage and clean peer-reviewed handoff.'
      : idx === 0
        ? ', improving workflow speed by [X%] and supporting [N+] active users.'
        : idx === 1
          ? ', cutting manual processing effort by [Y hrs/week] through repeatable validation.'
          : ', delivering a verified prototype ahead of deadline with clear measurable outcomes.';
    return `${verb} ${body.charAt(0).toLowerCase() + body.slice(1)}${metricTail}`;
  });

  const skillsLine = lines.find((l) => /^skills?:/i.test(l));
  const extractedSkills = skillsLine
    ? skillsLine
        .replace(/^skills?:/i, '')
        .split(/[,|]+/)
        .map((s) => s.trim())
        .filter((s) => s && !/teamwork|leadership|communication|hardworking/i.test(s))
        .slice(0, 6)
    : ['Problem Solving', 'Structured Execution', 'Verified Portfolio Delivery'];

  const improvedSummary = `Results-focused candidate combining ${extractedSkills.slice(0, 4).join(', ')} to deliver verifiable, real-world outcomes. Proven track record of translating complex requirements into tested projects, clear documentation, and measurable improvements.`;

  const improvedResumeText = [
    'PROFESSIONAL SUMMARY',
    improvedSummary,
    '',
    'HIGH-IMPACT EXPERIENCE & PROJECTS (BOOSTED)',
    ...improvedBullets.map((b) => `• ${b}`),
    '',
    'CORE TECHNICAL & DOMAIN SKILLS',
    extractedSkills.join(' · '),
    '',
    'PROOF LINKS',
    'Portfolio / GitHub: [insert verified link] · PRISM Proof Passport Verified',
  ].join('\n');

  return {
    score,
    grade,
    headline,
    roastLines,
    buzzwordsCaught,
    metricsFound,
    improvedSummary,
    improvedBullets,
    improvedResumeText,
  };
}

/* ─── 2. Day in the Life Narrative Story Simulator ──────────────────────── */

export interface DayStoryChapter {
  time: string;
  phase: string;
  title: string;
  narrative: string;
  toolOrArtifact: string;
  vibe: 'focus' | 'collab' | 'crisis' | 'win';
}

export interface DayInLifeStory {
  careerTitle: string;
  sector: string;
  heroName: string;
  setting: string;
  chapters: DayStoryChapter[];
  biggestThrill: string;
  honestReality: string;
}

export function generateDayInLifeStory(careerTitle: string, userName?: string): DayInLifeStory {
  const hero = userName?.trim() || 'You';
  const matched =
    CAREER_UNIVERSE.find((c) => c.title.toLowerCase() === careerTitle.toLowerCase()) ??
    CAREER_UNIVERSE.find((c) => careerTitle.toLowerCase().includes(c.id.replace(/-/g, ' ')) || c.title.toLowerCase().includes(careerTitle.toLowerCase()));

  const title = matched?.title ?? careerTitle;
  const sector = matched?.sector ?? 'Modern Career Track';
  const primaryTool = matched?.coreSkills[0] ?? 'Core Domain Craft';
  const secondaryTool = matched?.coreSkills[1] ?? 'Analytical Systems';
  const signatureMoment =
    matched?.dayHighlight ??
    `Leading a high-impact ${title} deliverable from messy morning ambiguity to a verified afternoon breakthrough.`;

  const settingMap: Record<string, string> = {
    'Space & Astronomy': 'Mission Control Simulation Lab & Observatory Console',
    'Medicine & Life Sciences': 'Tertiary Teaching Hospital & Clinical Diagnostics Wing',
    'Pure Sciences & Research': 'National Research Laboratory & Precision Instrumentation Suite',
    'Engineering & Technology': 'High-Velocity Product War Room & Cloud Terminal',
    'Architecture & Urban Design': 'Sunlit Architectural Studio & Active Construction Site',
    'Civil Services, Police & Law': 'District Command Headquarters & Legal Briefing Chamber',
    'Education & Academia': 'Interactive Lecture Hall & Innovation Mentoring Lab',
    'Business, Accounts & Finance': 'Financial Strategy Floor & Executive Boardroom',
    'Arts, Literature & Media': 'Creative Writers’ & Visual Production Studio',
    'Humanities, Politics & Geography': 'Geospatial Mapping Center & Heritage Archive',
    'Aviation & Earth Sciences': 'Flight Deck Briefing Room & Coastal Field Station',
  };

  return {
    careerTitle: title,
    sector,
    heroName: hero,
    setting: settingMap[sector] ?? 'Modern Collaborative Workspace',
    chapters: [
      {
        time: '08:15 AM',
        phase: 'Morning Ignition',
        title: 'Setting the Compass Before the Noise Starts',
        narrative: `${hero} arrives at the ${settingMap[sector]?.toLowerCase() ?? 'workspace'} with a fresh cup of filter coffee and opens today’s priority log. Three urgent messages are already blinking, but instead of reacting blindly, ${hero} locks in the one high-leverage objective that will define the day in ${title}.`,
        toolOrArtifact: `${primaryTool} Briefing Checklist`,
        vibe: 'focus',
      },
      {
        time: '10:30 AM',
        phase: 'Deep Craft',
        title: 'Hands-On Mastery in Action',
        narrative: `Phones go on silent. ${hero} dives straight into the heart of the role: ${signatureMoment} Every detail matters — the small habits built during training in ${matched?.subjects.slice(0, 2).join(' & ') ?? 'foundational subjects'} suddenly pay off in real time.`,
        toolOrArtifact: `${primaryTool} + ${secondaryTool}`,
        vibe: 'collab',
      },
      {
        time: '01:45 PM',
        phase: 'The Curveball',
        title: 'Unexpected Problem Under Time Pressure',
        narrative: `Right after lunch, an unexpected snag hits: a key assumption fails under real-world conditions and the deadline won’t budge. A teammate asks, "Should we delay?" ${hero} stays calm, isolates the root cause in 20 minutes, and proposes a crisp two-option recovery plan backed by hard evidence.`,
        toolOrArtifact: 'Root-Cause Trade-Off Memo',
        vibe: 'crisis',
      },
      {
        time: '04:30 PM',
        phase: 'The Breakthrough',
        title: 'Shipping Visible Impact',
        narrative: `The revised approach works on the first test! Stakeholders nod in relief as ${hero} walks them through the final outcome clearly — zero jargon, pure clarity. Seeing real people benefit directly from today’s craft is the exact spark that makes ${title} unforgettable.`,
        toolOrArtifact: 'Verified Milestone Sign-Off',
        vibe: 'win',
      },
      {
        time: '07:15 PM',
        phase: 'Evening Reflection',
        title: 'Compounding Tomorrow’s Edge',
        narrative: `Before logging off, ${hero} jots down one lesson learned and lines up tomorrow’s first 30-minute sprint. Tired in the best way — the kind of fatigue that comes from meaningful craft, real ownership, and growing sharper every single week.`,
        toolOrArtifact: 'Personal Growth Log',
        vibe: 'focus',
      },
    ],
    biggestThrill: matched?.pros[0] ?? 'Seeing your specialized skills solve real-world problems with visible human impact.',
    honestReality: matched?.challenges[0] ?? 'Real mastery demands patience, steady discipline, and staying calm when plans change.',
  };
}

/* ─── 3. Career "What-If" Combo Time Machine ────────────────────────────── */

export const WHAT_IF_DOMAINS = [
  'Artificial Intelligence',
  'Space & Astronomy',
  'Medicine & Biotech',
  'Music & Cinema',
  'Finance & FinTech',
  'Climate & Ocean Tech',
  'Robotics & Hardware',
  'Law & Cyber Policy',
  'Gaming & Architecture',
  'Sports Analytics',
] as const;

export interface WhatIfComboResult {
  hybridTitle: string;
  tagline: string;
  projectedSalaryRange: string;
  year1Milestone: string;
  year3Milestone: string;
  year5Milestone: string;
  starterProjects: string[];
  rarityLabel: string;
}

export function generateWhatIfCombo(
  domainA: string,
  domainB: string,
  workMode: 'india-metro' | 'global-remote' | 'startup-equity',
  yearsAhead: number
): WhatIfComboResult {
  const same = domainA === domainB;
  const comboKey = `${domainA} × ${domainB}`;
  const hybridTitle = same
    ? `Principal ${domainA} Visionary`
    : `${domainA.split(' ')[0]} × ${domainB.split(' ')[0]} Systems Architect`;

  const baseLow = workMode === 'global-remote' ? 28 : workMode === 'startup-equity' ? 18 : 14;
  const baseHigh = workMode === 'global-remote' ? 95 : workMode === 'startup-equity' ? 80 : 48;
  const growthFactor = 1 + (yearsAhead - 1) * 0.16;
  const low = Math.round(baseLow * growthFactor);
  const high = Math.round(baseHigh * growthFactor);

  return {
    hybridTitle,
    tagline: `A rare interdisciplinary specialist uniting ${domainA} with ${domainB} — the exact intersection where less than 2% of candidates compete.`,
    projectedSalaryRange:
      workMode === 'startup-equity'
        ? `₹${low}L – ₹${high}L / yr + 0.5–2% Equity`
        : workMode === 'global-remote'
          ? `₹${low}L – ₹${high}L / yr ($${Math.round((low * 100000) / 84000)}k–$${Math.round((high * 100000) / 84000)}k USD Remote)`
          : `₹${low}L – ₹${high}L / yr (Metro Hub)`,
    year1Milestone: `Build 2 flagship portfolio proofs blending ${domainA} tools with real ${domainB} problems and publish a case study.`,
    year3Milestone: `Lead a cross-functional ${comboKey} initiative, speak at an industry meetup, and mentor junior builders.`,
    year5Milestone: `Command senior architect or founder leverage in ${comboKey} with global consulting/advisory optionality.`,
    starterProjects: [
      `Open-source ${domainA.split(' ')[0]} toolkit solving a real bottleneck in ${domainB}`,
      `Interactive public data explorer benchmarking ${domainA} trends inside ${domainB}`,
      `End-to-end capstone prototype validated with 10 real users in ${domainB}`,
    ],
    rarityLabel: same ? 'MASTER SPECIALIST · TOP 5%' : 'HYBRID UNICORN · TOP 1%',
  };
}

/* ─── 4. Career DNA Archetype Trading Card ──────────────────────────────── */

export interface CareerDnaCard {
  archetypeName: string;
  codeName: string;
  rarity: 'RARE' | 'EPIC' | 'LEGENDARY';
  superpower: string;
  signatureQuote: string;
  elementColor: string;
  stats: {
    logic: number;
    creativity: number;
    execution: number;
    communication: number;
    proof: number;
  };
  overallPower: number;
}

export function computeCareerArchetype(
  report: CareerReport | null,
  progress: CareerProgressState,
  osState: CareerOSState,
  xp: number
): CareerDnaCard {
  const topTitle = (report?.careerPaths[0]?.title ?? 'Systems Builder').toLowerCase();
  const skillsCount = report?.intakeSnapshot.currentSkills.length ?? 4;
  const completedCount = progress.completedTaskIds.length;
  const proofsCount = osState.verifiedProofs.length;
  const interviewsCount = osState.interviewSessions.length;

  let archetypeName = 'The Systems Alchemist';
  let codeName = 'PRISM-ARC-01';
  let superpower = 'Turns messy complexity into structured, shippable momentum.';
  let signatureQuote = 'Proof beats hype — every milestone compounds.';
  let elementColor = 'from-blue-600 via-indigo-600 to-violet-600';

  if (/design|art|ux|author|writer|media/i.test(topTitle)) {
    archetypeName = 'The Creative Architect';
    codeName = 'PRISM-LUX-07';
    superpower = 'Transforms human empathy into unforgettable products and stories.';
    signatureQuote = 'Clarity and craft win hearts before code even runs.';
    elementColor = 'from-fuchsia-600 via-rose-500 to-amber-500';
  } else if (/data|econom|financ|bank|account|quant/i.test(topTitle)) {
    archetypeName = 'The Signal Strategist';
    codeName = 'PRISM-SIG-04';
    superpower = 'Spots high-value patterns hidden inside noisy real-world markets.';
    signatureQuote = 'In a world of guesses, calibrated evidence rules.';
    elementColor = 'from-emerald-500 via-teal-500 to-cyan-600';
  } else if (/doctor|bio|astro|physic|chem|scien|climate/i.test(topTitle)) {
    archetypeName = 'The Frontier Explorer';
    codeName = 'PRISM-COS-09';
    superpower = 'Pushes human knowledge forward through fearless experimentation.';
    signatureQuote = 'Curiosity is the ultimate career compass.';
    elementColor = 'from-violet-600 via-purple-600 to-cyan-500';
  } else if (/police|ias|law|policy|civic/i.test(topTitle)) {
    archetypeName = 'The Civic Guardian';
    codeName = 'PRISM-CIV-05';
    superpower = 'Commands calm, ethical leadership when real communities count on it.';
    signatureQuote = 'Integrity under pressure builds generational impact.';
    elementColor = 'from-amber-500 via-orange-600 to-rose-600';
  }

  const logic = Math.min(99, 64 + skillsCount * 4 + (report ? 8 : 0));
  const creativity = Math.min(99, 62 + (osState.testDrives.length * 7) + (xp > 300 ? 12 : 6));
  const execution = Math.min(99, 55 + completedCount * 9 + (osState.applications.length * 4));
  const communication = Math.min(99, 58 + interviewsCount * 10 + osState.parentBriefs.length * 6);
  const proof = Math.min(99, 52 + proofsCount * 15 + osState.jdAnalyses.length * 6);
  const overallPower = Math.round((logic + creativity + execution + communication + proof) / 5);

  const rarity: CareerDnaCard['rarity'] =
    overallPower >= 82 ? 'LEGENDARY' : overallPower >= 68 ? 'EPIC' : 'RARE';

  return {
    archetypeName,
    codeName,
    rarity,
    superpower,
    signatureQuote,
    elementColor,
    stats: { logic, creativity, execution, communication, proof },
    overallPower,
  };
}

/* ─── 5. 60-Second Daily Skill Blitz Question Bank ──────────────────────── */

export interface BlitzQuestion {
  id: string;
  domain: 'Tech & AI' | 'Physics & Space' | 'Biology & Medicine' | 'Finance & Accounts' | 'Civics & History' | 'Logic & Design';
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export const SKILL_BLITZ_QUESTIONS: BlitzQuestion[] = [
  {
    id: 'q1',
    domain: 'Tech & AI',
    question: 'Which SQL clause filters aggregated groups AFTER a GROUP BY operation?',
    options: ['WHERE', 'HAVING', 'ORDER BY', 'DISTINCT'],
    correctIndex: 1,
    explanation: 'WHERE filters individual rows before grouping; HAVING filters grouped aggregates.',
  },
  {
    id: 'q2',
    domain: 'Physics & Space',
    question: 'What is the approximate escape velocity needed to leave Earth’s gravity from its surface?',
    options: ['7.9 km/s', '11.2 km/s', '16.7 km/s', '3.1 km/s'],
    correctIndex: 1,
    explanation: 'Earth’s surface escape velocity is ~11.186 km/s (~40,270 km/h).',
  },
  {
    id: 'q3',
    domain: 'Biology & Medicine',
    question: 'Which organ produces insulin to regulate blood glucose levels?',
    options: ['Liver', 'Kidney', 'Pancreas', 'Spleen'],
    correctIndex: 2,
    explanation: 'Beta cells in the Islets of Langerhans inside the pancreas secrete insulin.',
  },
  {
    id: 'q4',
    domain: 'Finance & Accounts',
    question: 'In accounting, the fundamental balance-sheet equation is Assets = ?',
    options: ['Revenue − Expenses', 'Liabilities + Equity', 'Cash + Inventory', 'Profit × Margin'],
    correctIndex: 1,
    explanation: 'Every asset is funded either by debt (Liabilities) or owner capital (Equity).',
  },
  {
    id: 'q5',
    domain: 'Civics & History',
    question: 'Which Article of the Indian Constitution guarantees the Right to Equality before Law?',
    options: ['Article 14', 'Article 21', 'Article 32', 'Article 356'],
    correctIndex: 0,
    explanation: 'Article 14 guarantees equality before law and equal protection of the laws.',
  },
  {
    id: 'q6',
    domain: 'Tech & AI',
    question: 'What is the worst-case time complexity of Binary Search on a sorted array of size N?',
    options: ['O(1)', 'O(log N)', 'O(N)', 'O(N log N)'],
    correctIndex: 1,
    explanation: 'Binary search halves the remaining search interval on every comparison: O(log N).',
  },
  {
    id: 'q7',
    domain: 'Physics & Space',
    question: 'ISRO’s Aditya-L1 mission studies the Sun from which special gravitational balance point?',
    options: ['Low Earth Orbit', 'Lagrange Point L1', 'Geostationary Orbit', 'Lunar South Pole'],
    correctIndex: 1,
    explanation: 'L1 lies ~1.5 million km from Earth toward the Sun, giving an uninterrupted solar view.',
  },
  {
    id: 'q8',
    domain: 'Logic & Design',
    question: 'In the STAR interview framework, which part proves measurable real-world impact?',
    options: ['Situation', 'Task', 'Action', 'Result'],
    correctIndex: 3,
    explanation: 'Result quantifies what actually changed because of your actions (%, time saved, revenue).',
  },
  {
    id: 'q9',
    domain: 'Finance & Accounts',
    question: 'If a startup’s revenue grows from ₹20L to ₹30L, what is the percentage growth?',
    options: ['33%', '40%', '50%', '66%'],
    correctIndex: 2,
    explanation: '(30 − 20) / 20 × 100 = 50% growth.',
  },
  {
    id: 'q10',
    domain: 'Biology & Medicine',
    question: 'Which blood cells are primarily responsible for fighting infections and building immunity?',
    options: ['Red Blood Cells', 'White Blood Cells (Leukocytes)', 'Platelets', 'Plasma Proteins'],
    correctIndex: 1,
    explanation: 'Leukocytes (neutrophils, lymphocytes, macrophages) defend the body against pathogens.',
  },
  {
    id: 'q11',
    domain: 'Civics & History',
    question: 'Which latitude line passes nearly through the middle of India across 8 states?',
    options: ['Equator', 'Tropic of Capricorn', 'Tropic of Cancer', 'Arctic Circle'],
    correctIndex: 2,
    explanation: 'The Tropic of Cancer (23.5° N) passes through Gujarat, Rajasthan, MP, Chhattisgarh, Jharkhand, WB, Tripura, and Mizoram.',
  },
  {
    id: 'q12',
    domain: 'Tech & AI',
    question: 'In HTTP APIs, what status code means "Too Many Requests / Rate Limit Exceeded"?',
    options: ['401', '404', '429', '502'],
    correctIndex: 2,
    explanation: 'HTTP 429 signals rate limiting — one reason PRISM v3 runs keyless with zero 429 errors!',
  },
  {
    id: 'q13',
    domain: 'Logic & Design',
    question: 'Which color-contrast ratio is the WCAG AA minimum standard for normal body text?',
    options: ['2.0 : 1', '3.0 : 1', '4.5 : 1', '10.0 : 1'],
    correctIndex: 2,
    explanation: 'WCAG 2.1 AA requires at least 4.5:1 contrast for readable standard body text.',
  },
  {
    id: 'q14',
    domain: 'Physics & Space',
    question: 'Which phenomenon explains why the sky appears blue during a clear afternoon?',
    options: ['Rayleigh Scattering', 'Doppler Shift', 'Nuclear Fusion', 'Total Internal Reflection'],
    correctIndex: 0,
    explanation: 'Shorter blue wavelengths scatter much more strongly off atmospheric molecules than red light.',
  },
  {
    id: 'q15',
    domain: 'Finance & Accounts',
    question: 'What does ROI stand for when comparing college tuition vs career earnings?',
    options: ['Rate of Inflation', 'Return on Investment', 'Ratio of Income', 'Reserve of Interest'],
    correctIndex: 1,
    explanation: 'Return on Investment measures net financial gain relative to cost invested.',
  },
  {
    id: 'q16',
    domain: 'Civics & History',
    question: 'Who is known as the chief architect of the Indian Constitution?',
    options: ['Sardar Patel', 'Dr. B. R. Ambedkar', 'Mahatma Gandhi', 'C. Rajagopalachari'],
    correctIndex: 1,
    explanation: 'Dr. B. R. Ambedkar chaired the Drafting Committee of the Constituent Assembly.',
  },
];

/* ─── 6. Gamification, XP, Levels, Streaks & Weekly Goal Ring ───────────── */

export interface AchievementBadge {
  id: string;
  label: string;
  description: string;
  unlocked: boolean;
}

export interface GamificationSummary {
  totalXp: number;
  level: number;
  levelTitle: string;
  xpIntoLevel: number;
  xpForNextLevel: number;
  levelProgressPct: number;
  streakDays: number;
  weeklyPct: number;
  weeklyLoggedMinutes: number;
  weeklyGoalMinutes: number;
  badges: AchievementBadge[];
}

const LEVEL_TIERS = [
  { minXp: 0, title: 'Career Explorer' },
  { minXp: 250, title: 'Pathfinder' },
  { minXp: 600, title: 'Skill Builder' },
  { minXp: 1100, title: 'Proof Specialist' },
  { minXp: 1800, title: 'Career Architect' },
  { minXp: 2700, title: 'PRISM Legend' },
];

export function createInitialFunState(): FunProgressState {
  const today = new Date().toISOString().slice(0, 10);
  return {
    bonusXp: 120,
    streakDays: 3,
    lastActiveDate: today,
    weeklyGoalMinutes: 300, // 5 hours default weekly ring target
    weeklyLoggedMinutes: 120,
    weeklyTasksTarget: 5,
    blitzBestScore: 0,
    blitzGamesPlayed: 0,
    resumesRoasted: 0,
    storiesRead: 0,
    battlesRun: 0,
    focusSessionsCompleted: 0,
    bossBattlesWon: 0,
  };
}

export function computeGamification(
  report: CareerReport | null,
  progress: CareerProgressState,
  osState: CareerOSState,
  fun: FunProgressState
): GamificationSummary {
  const totalXp =
    fun.bonusXp +
    (report ? 100 : 0) +
    progress.completedTaskIds.length * 60 +
    osState.verifiedProofs.length * 140 +
    osState.interviewSessions.length * 90 +
    osState.jdAnalyses.length * 70 +
    osState.testDrives.length * 60 +
    osState.applications.length * 30;

  let tierIdx = 0;
  for (let i = LEVEL_TIERS.length - 1; i >= 0; i--) {
    if (totalXp >= LEVEL_TIERS[i].minXp) {
      tierIdx = i;
      break;
    }
  }
  const currentFloor = LEVEL_TIERS[tierIdx].minXp;
  const nextFloor = LEVEL_TIERS[tierIdx + 1]?.minXp ?? currentFloor + 1000;
  const xpIntoLevel = totalXp - currentFloor;
  const xpForNextLevel = nextFloor - currentFloor;
  const levelProgressPct = Math.min(100, Math.round((xpIntoLevel / xpForNextLevel) * 100));

  const weeklyGoalMinutes = Math.max(60, fun.weeklyGoalMinutes || 300);
  const weeklyLoggedMinutes = fun.weeklyLoggedMinutes + progress.completedTaskIds.length * 30;
  const weeklyPct = Math.min(100, Math.round((weeklyLoggedMinutes / weeklyGoalMinutes) * 100));

  const badges: AchievementBadge[] = [
    {
      id: 'first-proof',
      label: 'Proof Verified',
      description: 'Earned at least 1 Verified Skill Receipt',
      unlocked: osState.verifiedProofs.length >= 1,
    },
    {
      id: 'roast-survivor',
      label: 'Roast Survivor',
      description: 'Completed a Resume Roast & Boost',
      unlocked: fun.resumesRoasted >= 1,
    },
    {
      id: 'blitz-champ',
      label: 'Blitz Sprinter',
      description: 'Scored 60+ in the 60s Skill Blitz',
      unlocked: fun.blitzBestScore >= 60,
    },
    {
      id: 'weekly-crusher',
      label: 'Ring Crusher',
      description: 'Hit 100% of your Weekly Goal Ring',
      unlocked: weeklyPct >= 100,
    },
    {
      id: 'boss-slayer',
      label: 'Boss Slayer',
      description: 'Won a Boss Battle Interview Arena run',
      unlocked: fun.bossBattlesWon >= 1 || osState.interviewSessions.length >= 2,
    },
    {
      id: 'explorer',
      label: 'World Explorer',
      description: 'Compared careers in Skill Battle or Day-in-Life',
      unlocked: fun.battlesRun >= 1 || fun.storiesRead >= 1,
    },
  ];

  return {
    totalXp,
    level: tierIdx + 1,
    levelTitle: LEVEL_TIERS[tierIdx].title,
    xpIntoLevel,
    xpForNextLevel,
    levelProgressPct,
    streakDays: Math.max(1, fun.streakDays),
    weeklyPct,
    weeklyLoggedMinutes,
    weeklyGoalMinutes,
    badges,
  };
}
