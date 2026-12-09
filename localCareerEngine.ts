import type {
  CareerIntake,
  CareerPath,
  CareerReport,
  CareerRoadmap,
  InterviewQuestionItem,
  JdGapAnalysis,
  MarketCitation,
  OpportunityItem,
  ParentBriefResult,
  SkillGap,
} from '../src/types/career.ts';

interface CareerArchetype {
  id: string;
  title: string;
  roleCategory: string;
  keywords: string[];
  coreSkillsRequired: string[];
  indiaSalary: string;
  globalSalary: string;
  demandTrend: 'rising' | 'steady' | 'emerging';
  demandSignalIndia: string;
  demandSignalGlobal: string;
  firstMilestone: string;
  whyItFits: string;
  gapCatalog: {
    skill: string;
    category: SkillGap['category'];
    priority: SkillGap['priority'];
    hours: number;
    reason: string;
  }[];
  resources: {
    title: string;
    provider: string;
    type: 'course' | 'certification' | 'project' | 'documentation';
    url: string;
    hours: number;
  }[];
  citations: Omit<MarketCitation, 'id' | 'publishedOrObservedDate'>[];
}

const ARCHETYPES: CareerArchetype[] = [
  {
    id: 'applied-ai',
    title: 'Applied AI Systems Engineer',
    roleCategory: 'AI Engineering & Backend',
    keywords: [
      'ai', 'ml', 'llm', 'machine learning', 'python', 'typescript', 'node', 'fastapi',
      'rag', 'agent', 'nlp', 'deep learning', 'pytorch', 'backend', 'api', 'software', 'cse', 'coding',
    ],
    coreSkillsRequired: ['Python', 'TypeScript', 'REST APIs', 'SQL / PostgreSQL', 'LLM Evaluation', 'Docker'],
    indiaSalary: '₹45k–₹90k/mo internship · ₹12L–₹22L entry CTC',
    globalSalary: '$35–$55/hr internship · $95k–$140k entry',
    demandTrend: 'rising',
    demandSignalIndia:
      'Product startups and GCCs in Hyderabad, Bengaluru, and Pune increasingly evaluate candidates on API reliability, structured outputs, and automated evaluation harnesses rather than notebook-only demos.',
    demandSignalGlobal:
      'Engineering teams prioritize builders who can ship reliable AI workflows with typed schemas, latency telemetry, and deterministic automated tests.',
    firstMilestone: 'Ship a schema-validated API service with a 25-case automated accuracy and latency benchmark.',
    whyItFits:
      'Connects your software and analytical baseline directly to high-growth Applied AI engineering tracks focused on production systems rather than research-only PhDs.',
    gapCatalog: [
      {
        skill: 'Automated Testing & Evaluation Harnesses',
        category: 'technical',
        priority: 'critical',
        hours: 14,
        reason: 'Primary differentiator between toy prototypes and production AI/backend engineers.',
      },
      {
        skill: 'SQL Indexing & Relational Schema Design',
        category: 'technical',
        priority: 'critical',
        hours: 12,
        reason: 'Tested heavily in technical screens for backend and applied AI internships.',
      },
      {
        skill: 'Docker & CI/CD Pipelines',
        category: 'tooling',
        priority: 'high',
        hours: 10,
        reason: 'Proves you can ship reproducible builds instead of "works on my machine" demos.',
      },
      {
        skill: 'System Design & Latency Trade-offs',
        category: 'soft-skill',
        priority: 'moderate',
        hours: 8,
        reason: 'Required to defend architectural choices clearly in interviews and code vivas.',
      },
    ],
    resources: [
      { title: 'Full Stack Open — TypeScript & Testing', provider: 'University of Helsinki', type: 'course', url: 'https://fullstackopen.com/en/', hours: 12 },
      { title: 'PostgreSQL EXPLAIN & Indexing Guide', provider: 'PostgreSQL Docs', type: 'documentation', url: 'https://www.postgresql.org/docs/current/using-explain.html', hours: 5 },
      { title: 'Docker Official Getting Started Guide', provider: 'Docker Docs', type: 'documentation', url: 'https://docs.docker.com/get-started/', hours: 6 },
    ],
    citations: [
      {
        title: 'NASSCOM Tech Industry Strategic Review — India AI & GCC Talent Demand',
        source: 'nasscom.in',
        url: 'https://nasscom.in/knowledge-center/publications',
        signalSummary: 'Global Capability Centers and product startups continue expanding early-career AI systems and backend platform roles.',
        linkedPathTitle: 'Applied AI Systems Engineer',
      },
      {
        title: 'Stack Overflow Developer Survey — Core Languages & Production Tooling',
        source: 'survey.stackoverflow.co',
        url: 'https://survey.stackoverflow.co/',
        signalSummary: 'Python, TypeScript, PostgreSQL, and Docker remain top co-occurring requirements across entry-level engineering roles.',
        linkedPathTitle: 'Applied AI Systems Engineer',
      },
    ],
  },
  {
    id: 'fullstack-product',
    title: 'Full-Stack Product Engineer',
    roleCategory: 'Web & Software Engineering',
    keywords: [
      'react', 'next', 'javascript', 'typescript', 'html', 'css', 'web', 'frontend',
      'fullstack', 'full-stack', 'node', 'express', 'tailwind', 'app', 'saas', 'ui', 'software',
    ],
    coreSkillsRequired: ['TypeScript', 'React', 'Node.js / Express', 'SQL', 'Testing', 'Git'],
    indiaSalary: '₹35k–₹75k/mo internship · ₹9L–₹18L entry CTC',
    globalSalary: '$30–$50/hr internship · $85k–$125k entry',
    demandTrend: 'steady',
    demandSignalIndia:
      'High-velocity SaaS teams and consumer tech startups hire engineers who can own end-to-end features across React interfaces, typed APIs, and database migrations.',
    demandSignalGlobal:
      'Product engineering teams favor full-stack builders who pair crisp UI execution with reliable API contracts and automated regression tests.',
    firstMilestone: 'Deploy a full-stack typed web app with persistent storage, clean responsive UI, and passing API tests.',
    whyItFits:
      'Maximizes your ability to ship visible, interactive user-facing products quickly while building deep full-stack engineering fundamentals.',
    gapCatalog: [
      {
        skill: 'End-to-End Type Safety & API Contracts',
        category: 'technical',
        priority: 'critical',
        hours: 12,
        reason: 'Prevents silent frontend/backend mismatches in production web apps.',
      },
      {
        skill: 'Database Modeling & Auth Flows',
        category: 'technical',
        priority: 'critical',
        hours: 12,
        reason: 'Expected baseline for any full-stack take-home assignment or internship project.',
      },
      {
        skill: 'Automated Unit & Integration Testing',
        category: 'tooling',
        priority: 'high',
        hours: 8,
        reason: 'Signals professional engineering discipline to hiring managers.',
      },
      {
        skill: 'Web Performance & Accessibility Audits',
        category: 'domain',
        priority: 'moderate',
        hours: 6,
        reason: 'Helps portfolio apps stand out immediately during recruiter review.',
      },
    ],
    resources: [
      { title: 'MDN Web Docs — Modern JavaScript & Web APIs', provider: 'MDN', type: 'documentation', url: 'https://developer.mozilla.org/en-US/docs/Web', hours: 8 },
      { title: 'React Official Interactive Learn Guide', provider: 'react.dev', type: 'documentation', url: 'https://react.dev/learn', hours: 10 },
      { title: 'GitHub Actions CI Quickstart', provider: 'GitHub Docs', type: 'documentation', url: 'https://docs.github.com/en/actions/quickstart', hours: 4 },
    ],
    citations: [
      {
        title: 'GitHub Octoverse — TypeScript & Web Ecosystem Hiring Trends',
        source: 'github.blog',
        url: 'https://github.blog/news-insights/octoverse/',
        signalSummary: 'TypeScript and React remain among the highest-adoption stacks across commercial web and developer-tool repositories.',
        linkedPathTitle: 'Full-Stack Product Engineer',
      },
    ],
  },
  {
    id: 'data-analytics',
    title: 'Data & Analytics Engineer',
    roleCategory: 'Data Science & Business Intelligence',
    keywords: [
      'data', 'sql', 'excel', 'power bi', 'tableau', 'analytics', 'statistics', 'pandas',
      'python', 'finance', 'business', 'dashboard', 'etl', 'bi', 'math', 'economics',
    ],
    coreSkillsRequired: ['SQL', 'Python (Pandas)', 'Data Modeling', 'BI Dashboards', 'Statistics', 'Data Cleaning'],
    indiaSalary: '₹30k–₹65k/mo internship · ₹8L–₹16L entry CTC',
    globalSalary: '$28–$45/hr internship · $80k–$118k entry',
    demandTrend: 'rising',
    demandSignalIndia:
      'FinTech, e-commerce, and enterprise GCCs consistently hire analysts and analytics engineers who turn messy SQL tables into decision-ready KPI models.',
    demandSignalGlobal:
      'Organizations value candidates who combine strong SQL window functions and data-quality testing with clear executive storytelling.',
    firstMilestone: 'Publish a reproducible SQL + Python cohort retention and KPI diagnosis case study on a public dataset.',
    whyItFits:
      'Turns structured thinking, SQL/spreadsheet skills, and domain curiosity into measurable business insights with fast entry-level hiring velocity.',
    gapCatalog: [
      {
        skill: 'Advanced SQL Window Functions & Query Tuning',
        category: 'technical',
        priority: 'critical',
        hours: 12,
        reason: 'Core live technical test across nearly every data analyst and analytics engineer screen.',
      },
      {
        skill: 'Reproducible Data Pipelines & Quality Checks',
        category: 'tooling',
        priority: 'high',
        hours: 10,
        reason: 'Separates production analytics engineers from ad-hoc spreadsheet users.',
      },
      {
        skill: 'Executive Metric Storytelling & A/B Experimentation',
        category: 'soft-skill',
        priority: 'high',
        hours: 8,
        reason: 'Hiring teams test whether you can tie metrics to concrete business recommendations.',
      },
    ],
    resources: [
      { title: 'Mode SQL Tutorial — Intermediate & Window Functions', provider: 'Mode', type: 'course', url: 'https://mode.com/sql-tutorial/', hours: 8 },
      { title: 'Kaggle Learn — Pandas & Data Visualization', provider: 'Kaggle', type: 'course', url: 'https://www.kaggle.com/learn', hours: 8 },
    ],
    citations: [
      {
        title: 'World Economic Forum — Future of Jobs Report (Data & AI Roles)',
        source: 'weforum.org',
        url: 'https://www.weforum.org/publications/the-future-of-jobs-report-2025/',
        signalSummary: 'Data analysts, analytics engineers, and AI specialists remain among the fastest-growing global roles through 2030.',
        linkedPathTitle: 'Data & Analytics Engineer',
      },
    ],
  },
  {
    id: 'cloud-devops-sec',
    title: 'Cloud, DevOps & Security Engineer',
    roleCategory: 'Infrastructure & Platform Engineering',
    keywords: [
      'cloud', 'aws', 'azure', 'gcp', 'docker', 'kubernetes', 'linux', 'devops',
      'cybersecurity', 'security', 'network', 'sre', 'terraform', 'ci/cd', 'bash', 'infrastructure',
    ],
    coreSkillsRequired: ['Linux & Shell', 'Docker', 'CI/CD', 'Cloud Fundamentals (AWS/GCP)', 'Networking & Security', 'Monitoring'],
    indiaSalary: '₹35k–₹70k/mo internship · ₹9L–₹19L entry CTC',
    globalSalary: '$32–$50/hr internship · $90k–$135k entry',
    demandTrend: 'rising',
    demandSignalIndia:
      'Cloud migrations and enterprise security compliance drive sustained demand for engineers skilled in Linux, containers, Terraform, and observability.',
    demandSignalGlobal:
      'Platform and security teams prioritize hands-on infrastructure automation and incident-debugging proof over rote certifications alone.',
    firstMilestone: 'Containerize a multi-service app with automated GitHub Actions CI, health checks, and least-privilege IAM notes.',
    whyItFits:
      'Builds rare infrastructure reliability and security skills that stay resilient across framework hype cycles.',
    gapCatalog: [
      {
        skill: 'Containerization & Multi-Stage Docker Builds',
        category: 'tooling',
        priority: 'critical',
        hours: 10,
        reason: 'Foundational building block for modern cloud deployments.',
      },
      {
        skill: 'Infrastructure as Code & Automated CI/CD',
        category: 'technical',
        priority: 'critical',
        hours: 14,
        reason: 'Demonstrates repeatable, auditable production operations.',
      },
      {
        skill: 'Cloud Security Basics & Observability Logging',
        category: 'domain',
        priority: 'high',
        hours: 10,
        reason: 'Core screening area for DevOps, SRE, and SecOps junior tracks.',
      },
    ],
    resources: [
      { title: 'Google Cloud Skills Boost — Cloud Foundations', provider: 'Google Cloud', type: 'course', url: 'https://www.cloudskillsboost.google/', hours: 10 },
      { title: 'OWASP Top 10 Web Application Security Risks', provider: 'OWASP', type: 'documentation', url: 'https://owasp.org/www-project-top-ten/', hours: 5 },
    ],
    citations: [
      {
        title: 'CNCF Cloud Native Survey — Container & Platform Engineering Adoption',
        source: 'cncf.io',
        url: 'https://www.cncf.io/reports/',
        signalSummary: 'Containerization, CI/CD automation, and cloud security remain top engineering investment areas.',
        linkedPathTitle: 'Cloud, DevOps & Security Engineer',
      },
    ],
  },
  {
    id: 'ux-product-design',
    title: 'Product & UX Designer',
    roleCategory: 'Design & Human-Centered Products',
    keywords: [
      'design', 'ux', 'ui', 'figma', 'drawing', 'art', 'creative', 'prototype',
      'user research', 'visual', 'product design', 'accessibility', 'healthtech', 'b.des', 'uceed',
    ],
    coreSkillsRequired: ['Figma & Prototyping', 'User Research', 'Information Architecture', 'Accessibility (WCAG)', 'Design Systems', 'Usability Testing'],
    indiaSalary: '₹25k–₹60k/mo internship · ₹8L–₹16L entry CTC',
    globalSalary: '$28–$45/hr internship · $80k–$120k entry',
    demandTrend: 'steady',
    demandSignalIndia:
      'Consumer apps, HealthTech, and SaaS teams look for designers who back visual polish with real user interviews and measurable conversion/usability gains.',
    demandSignalGlobal:
      'Design hiring managers favor portfolios showing real problem framing, iterative usability testing, and clear design-system thinking.',
    firstMilestone: 'Conduct 5 real user interviews on a broken everyday workflow and ship an interactive Figma redesign with before/after metrics.',
    whyItFits:
      'Combines empathy, visual communication, and structured problem solving into high-impact product design portfolios.',
    gapCatalog: [
      {
        skill: 'Structured User Interviews & Usability Testing',
        category: 'domain',
        priority: 'critical',
        hours: 10,
        reason: 'Separates true UX problem solvers from visual-only UI stylists.',
      },
      {
        skill: 'Reusable Component Libraries & Auto-Layout',
        category: 'tooling',
        priority: 'high',
        hours: 10,
        reason: 'Expected baseline for collaborating smoothly with frontend engineers.',
      },
      {
        skill: 'Case Study Framing & Product Metric Alignment',
        category: 'soft-skill',
        priority: 'high',
        hours: 8,
        reason: 'Essential for passing portfolio walkthrough interviews.',
      },
    ],
    resources: [
      { title: 'Nielsen Norman Group — UX Research & Usability Articles', provider: 'NN/g', type: 'documentation', url: 'https://www.nngroup.com/articles/', hours: 6 },
      { title: 'Figma Official Learn Design Curriculum', provider: 'Figma', type: 'course', url: 'https://help.figma.com/hc/en-us', hours: 8 },
    ],
    citations: [
      {
        title: 'Nielsen Norman Group — State of UX & Product Design Skills',
        source: 'nngroup.com',
        url: 'https://www.nngroup.com/',
        signalSummary: 'Teams prioritize designers who connect user research directly to measurable product outcomes and engineering feasibility.',
        linkedPathTitle: 'Product & UX Designer',
      },
    ],
  },
  {
    id: 'bio-health-ai',
    title: 'Bioinformatics & HealthTech Systems Analyst',
    roleCategory: 'Healthcare Technology & Life Sciences',
    keywords: [
      'biology', 'bio', 'medical', 'medicine', 'doctor', 'health', 'healthcare', 'neet',
      'biotech', 'bipc', 'clinical', 'genetics', 'pharma', 'life science', 'patient',
    ],
    coreSkillsRequired: ['Biology / Clinical Foundations', 'Python / Data Literacy', 'Statistical Analysis', 'Public Health Data', 'Scientific Writing', 'Research Ethics'],
    indiaSalary: '₹25k–₹55k/mo fellowship/intern · ₹7L–₹16L entry CTC',
    globalSalary: '$28–$44/hr intern · $78k–$118k entry',
    demandTrend: 'emerging',
    demandSignalIndia:
      'Hyderabad Genome Valley, diagnostic labs, and digital health startups increasingly combine biological science foundations with Python/SQL data literacy.',
    demandSignalGlobal:
      'Precision medicine, clinical trial analytics, and digital health platforms create high-growth interdisciplinary tracks beyond traditional MBBS-only routes.',
    firstMilestone: 'Analyze an open public health or clinical dataset and publish a clean 1-page visual findings brief.',
    whyItFits:
      'Bridges life-science interest with modern computational and healthcare technology pathways—expanding high-value options with lower debt risk.',
    gapCatalog: [
      {
        skill: 'Python & Biological/Clinical Dataset Exploration',
        category: 'technical',
        priority: 'critical',
        hours: 14,
        reason: 'Unlocks both bioinformatics research internships and digital health analytics roles.',
      },
      {
        skill: 'Biostatistics & Study Design Fundamentals',
        category: 'domain',
        priority: 'high',
        hours: 10,
        reason: 'Essential for interpreting clinical evidence rigorously.',
      },
      {
        skill: 'Healthcare Workflow & Accessibility Empathy',
        category: 'soft-skill',
        priority: 'moderate',
        hours: 6,
        reason: 'Helps translate technical insights into real patient/clinician value.',
      },
    ],
    resources: [
      { title: 'NCBI Bioinformatics Learning Resources', provider: 'NIH / NCBI', type: 'documentation', url: 'https://www.ncbi.nlm.nih.gov/home/learn/', hours: 8 },
      { title: 'Rosalind — Interactive Bioinformatics Problems', provider: 'Rosalind', type: 'project', url: 'https://rosalind.info/problems/locations/', hours: 10 },
    ],
    citations: [
      {
        title: 'IBEF — Indian Biotechnology & Digital Healthcare Growth Outlook',
        source: 'ibef.org',
        url: 'https://www.ibef.org/industry/biotechnology-india',
        signalSummary: 'Bio-pharma R&D hubs and digital diagnostics are expanding interdisciplinary hiring across life sciences and health data.',
        linkedPathTitle: 'Bioinformatics & HealthTech Systems Analyst',
      },
    ],
  },
  {
    id: 'product-fintech-biz',
    title: 'Associate Product Manager & FinTech Strategist',
    roleCategory: 'Product Management & Strategy',
    keywords: [
      'product', 'pm', 'management', 'business', 'finance', 'fintech', 'marketing', 'strategy',
      'startup', 'commerce', 'entrepreneur', 'communication', 'leadership', 'consulting', 'mba',
    ],
    coreSkillsRequired: ['Product Discovery & PRDs', 'SQL / Funnel Metrics', 'Market & Competitor Teardowns', 'Prioritization Frameworks', 'Wireframing', 'Stakeholder Communication'],
    indiaSalary: '₹30k–₹65k/mo internship · ₹10L–₹18L entry CTC',
    globalSalary: '$30–$48/hr internship · $88k–$130k entry',
    demandTrend: 'steady',
    demandSignalIndia:
      'Product companies select APM candidates who submit sharp product teardowns backed by real funnel metrics, user pain-point evidence, and clear MVP scoping.',
    demandSignalGlobal:
      'Strong early-career PMs differentiate themselves by shipping concrete prototypes and quantifying user impact rather than abstract slide decks.',
    firstMilestone: 'Publish a 2-page product teardown with 5 user interviews, metric tree, and prioritized 30-day feature roadmap.',
    whyItFits:
      'Leverages communication, structured decision-making, and analytical instincts to own product outcomes across engineering and business teams.',
    gapCatalog: [
      {
        skill: 'Product Metrics & Funnel Diagnosis (SQL/Sheets)',
        category: 'technical',
        priority: 'critical',
        hours: 10,
        reason: 'APM interviews heavily test quantitative root-cause analysis.',
      },
      {
        skill: 'PRD Writing & Scope Trade-off Clarity',
        category: 'domain',
        priority: 'high',
        hours: 10,
        reason: 'Core artifact reviewed in PM take-home assignments.',
      },
      {
        skill: 'Structured Product Sense & Case Communication',
        category: 'soft-skill',
        priority: 'high',
        hours: 8,
        reason: 'Decisive factor in live product-design and estimation rounds.',
      },
    ],
    resources: [
      { title: 'SVPG — Modern Product Management Articles', provider: 'Silicon Valley Product Group', type: 'documentation', url: 'https://www.svpg.com/articles/', hours: 5 },
      { title: 'Y Combinator Startup Library — Talking to Users & MVPs', provider: 'Y Combinator', type: 'course', url: 'https://www.ycombinator.com/library', hours: 6 },
    ],
    citations: [
      {
        title: 'NASSCOM Product & SaaS Ecosystem Report',
        source: 'nasscom.in',
        url: 'https://nasscom.in/knowledge-center/publications',
        signalSummary: 'B2B SaaS and FinTech product organizations prioritize data-literate early-career product managers with strong execution artifacts.',
        linkedPathTitle: 'Associate Product Manager & FinTech Strategist',
      },
    ],
  },
];

function isIndiaLocation(location?: string): boolean {
  if (!location) return true;
  return /india|hyderabad|bengaluru|bangalore|mumbai|pune|chennai|delhi|noida|gurgaon|kolkata|telangana|andhra|kerala|tamil|karnataka|maharashtra|inr|₹/i.test(
    location
  );
}

function scoreArchetype(arch: CareerArchetype, intake: CareerIntake): number {
  const haystack = [
    ...intake.currentSkills,
    ...intake.interests,
    intake.careerGoalNote ?? '',
    intake.educationStage,
  ]
    .join(' ')
    .toLowerCase();

  let score = 56;
  let hits = 0;
  for (const kw of arch.keywords) {
    if (haystack.includes(kw)) {
      hits += 1;
      score += 6;
    }
  }
  const normalizedSkills = new Set(intake.currentSkills.map((s) => s.toLowerCase()));
  for (const req of arch.coreSkillsRequired) {
    const reqLower = req.toLowerCase();
    const matched = Array.from(normalizedSkills).some(
      (s) => reqLower.includes(s) || s.includes(reqLower.split(' ')[0])
    );
    if (matched) score += 4;
  }

  if (
    intake.educationStage === 'high-school' &&
    (arch.id === 'ux-product-design' || arch.id === 'bio-health-ai' || arch.id === 'applied-ai')
  ) {
    score += 3;
  }
  if (hits === 0) score -= 6;
  return Math.max(58, Math.min(93, Math.round(score)));
}

export function generateLocalCareerReport(intake: CareerIntake): CareerReport {
  const now = new Date();
  const observedDate = now.toISOString().slice(0, 10);
  const india = isIndiaLocation(intake.targetLocation);

  const scored = ARCHETYPES.map((arch) => ({
    arch,
    fitScore: scoreArchetype(arch, intake),
  }))
    .sort((a, b) => b.fitScore - a.fitScore)
    .slice(0, 3);

  const topScores = scored.map((item, idx) => ({
    ...item,
    fitScore: idx === 0 ? item.fitScore : Math.min(item.fitScore, scored[0].fitScore - idx * 4),
  }));

  const primary = topScores[0];
  const userSkillLower = new Set(intake.currentSkills.map((s) => s.toLowerCase()));

  const careerPaths: CareerPath[] = topScores.map(({ arch, fitScore }, idx) => ({
    rank: idx + 1,
    title: arch.title,
    roleCategory: arch.roleCategory,
    fitScore,
    whyItFits: `${arch.whyItFits} Calibrated for your ${intake.educationStage.replace(/-/g, ' ')} stage (${intake.weeklyHoursAvailable} hrs/wk).`,
    marketDemandSignal: india ? arch.demandSignalIndia : arch.demandSignalGlobal,
    demandTrend: arch.demandTrend,
    typicalCompensationRange: india ? arch.indiaSalary : arch.globalSalary,
    coreSkillsRequired: arch.coreSkillsRequired,
    firstMilestone: arch.firstMilestone,
  }));

  const combinedGaps = [
    ...primary.arch.gapCatalog,
    ...topScores[1].arch.gapCatalog.slice(0, 2),
  ];
  const seenGap = new Set<string>();
  const skillGaps: SkillGap[] = [];
  for (const g of combinedGaps) {
    const key = g.skill.toLowerCase();
    if (seenGap.has(key)) continue;
    const alreadyOwned = Array.from(userSkillLower).some(
      (s) => s.length > 2 && key.includes(s)
    );
    seenGap.add(key);
    skillGaps.push({
      skill: g.skill,
      category: g.category,
      currentLevel: alreadyOwned ? 'beginner' : 'none',
      targetLevel: alreadyOwned ? 'production-ready' : 'intermediate',
      priority: g.priority,
      reason: g.reason,
      estimatedHoursToBridge: alreadyOwned ? Math.max(4, Math.round(g.hours * 0.7)) : g.hours,
    });
    if (skillGaps.length >= 5) break;
  }

  const hrs = intake.weeklyHoursAvailable;
  const dueIn = (days: number) => new Date(now.getTime() + days * 86400000).toISOString().slice(0, 10);
  const gap1 = skillGaps[0]?.skill || 'Core Technical Architecture';
  const gap2 = skillGaps[1]?.skill || 'Production Testing & Verification';
  const gap3 = skillGaps[2]?.skill || 'Deployment & Portfolio Polish';
  const topSkill = intake.currentSkills[0] || 'Core Foundations';
  const interestFocus = intake.interests[0] || primary.arch.roleCategory;

  const roadmap: CareerRoadmap = {
    30: {
      dayHorizon: 30,
      phaseTitle: 'Foundation & First Proof-of-Work',
      objective: `Convert your ${topSkill} baseline into verifiable artifacts targeting ${primary.arch.title}.`,
      weeklyFocusHours: hrs,
      milestoneDeliverable: primary.arch.firstMilestone,
      tasks: [
        {
          id: `t30-1-${now.getTime()}`,
          title: `Build core ${interestFocus} mini-project closing ${gap1}`,
          description: `Scope a focused artifact using ${intake.currentSkills.slice(0, 3).join(', ') || topSkill} with explicit edge-case tests and README trade-offs.`,
          estimatedHours: Math.max(4, Math.min(10, Math.round(hrs * 0.6))),
          deliverable: `Public repo or case study demonstrating ${gap1}`,
          dueDate: dueIn(10),
          source: 'base',
        },
        {
          id: `t30-2-${now.getTime()}`,
          title: `Pass 1 Proof Studio verification lab for ${topSkill}`,
          description: 'Complete an automated sandbox challenge or defend your public repository in a 3-question code viva to mint a verified PRISM receipt.',
          estimatedHours: Math.max(2, Math.min(6, Math.round(hrs * 0.35))),
          deliverable: 'Tamper-evident PRISM-XXXX verified proof receipt',
          dueDate: dueIn(20),
          source: 'base',
        },
        {
          id: `t30-3-${now.getTime()}`,
          title: `Practice & benchmark ${gap2}`,
          description: `Document measurable before-vs-after improvements while applying ${gap2} to your primary artifact.`,
          estimatedHours: Math.max(4, Math.min(8, Math.round(hrs * 0.5))),
          deliverable: `Benchmark summary & documented test suite for ${gap2}`,
          dueDate: dueIn(28),
          source: 'base',
        },
      ],
      recommendedResources: primary.arch.resources.slice(0, 2).map((r) => ({
        title: r.title,
        provider: r.provider,
        type: r.type,
        url: r.url,
        estimatedHours: r.hours,
        isFree: true,
      })),
    },
    60: {
      dayHorizon: 60,
      phaseTitle: 'Flagship Depth & JD Alignment',
      objective: `Ship a recruiter-ready flagship artifact integrating ${gap2} and ${gap3}.`,
      weeklyFocusHours: hrs,
      milestoneDeliverable: `Verified flagship ${primary.arch.title} portfolio project with automated checks.`,
      tasks: [
        {
          id: `t60-1-${now.getTime()}`,
          title: `Ship end-to-end flagship build incorporating ${gap3}`,
          description: 'Package your project cleanly with reproducible setup instructions, live demo notes, and architecture diagram.',
          estimatedHours: Math.max(6, Math.min(12, Math.round(hrs * 0.8))),
          deliverable: 'Deployed flagship repository with passing CI / verification notes',
          dueDate: dueIn(44),
          source: 'base',
        },
        {
          id: `t60-2-${now.getTime()}`,
          title: 'Compile 2 real job/internship descriptions in JD & ATS Studio',
          description: 'Benchmark your verified-weighted Hireability score and inject any remaining high-priority gaps cleanly.',
          estimatedHours: Math.max(3, Math.min(6, Math.round(hrs * 0.4))),
          deliverable: 'Truthful ATS-aligned bullet upgrades added to Proof Passport',
          dueDate: dueIn(56),
          source: 'base',
        },
      ],
      recommendedResources: [
        ...primary.arch.resources.slice(2),
        ...topScores[1].arch.resources.slice(0, 1),
      ].map((r) => ({
        title: r.title,
        provider: r.provider,
        type: r.type,
        url: r.url,
        estimatedHours: r.hours,
        isFree: true,
      })),
    },
    90: {
      dayHorizon: 90,
      phaseTitle: 'Interview Conversion & Targeted Applications',
      objective: 'Convert verified portfolio proof into interviews, hackathons, or internship offers.',
      weeklyFocusHours: hrs,
      milestoneDeliverable: `10 targeted high-fit applications + completed voice-analytics mock interviews for ${primary.arch.title}.`,
      tasks: [
        {
          id: `t90-1-${now.getTime()}`,
          title: `Complete 2 timed mock interviews in Interview Lab for ${primary.arch.title}`,
          description: 'Target 115–150 WPM clear pacing, minimal filler words, and complete STAR storytelling on your flagship project.',
          estimatedHours: Math.max(3, Math.min(6, Math.round(hrs * 0.4))),
          deliverable: '2 scored mock interview sessions (≥ 7.5/10)',
          dueDate: dueIn(74),
          source: 'base',
        },
        {
          id: `t90-2-${now.getTime()}`,
          title: 'Export Proof Passport & submit 10 tailored applications in Kanban',
          description: 'Track every application, hackathon, or scholarship deadline with calendar reminders and 48-hour cram briefs.',
          estimatedHours: Math.max(4, Math.min(8, Math.round(hrs * 0.5))),
          deliverable: '10 tracked high-fit applications with Proof Passport attached',
          dueDate: dueIn(88),
          source: 'base',
        },
      ],
      recommendedResources: topScores[2].arch.resources.slice(0, 1).map((r) => ({
        title: r.title,
        provider: r.provider,
        type: r.type,
        url: r.url,
        estimatedHours: r.hours,
        isFree: true,
      })),
    },
  };

  const citationsMap = new Map<string, MarketCitation>();
  let citIdx = 1;
  for (const { arch } of topScores) {
    for (const c of arch.citations) {
      if (!citationsMap.has(c.url)) {
        citationsMap.set(c.url, {
          id: `cit-${citIdx++}-${now.getTime()}`,
          title: c.title,
          url: c.url,
          source: c.source,
          signalSummary: c.signalSummary,
          publishedOrObservedDate: observedDate,
          linkedPathTitle: c.linkedPathTitle,
        });
      }
    }
  }
  const citations = Array.from(citationsMap.values());

  const ownedCount = primary.arch.coreSkillsRequired.filter((req) =>
    Array.from(userSkillLower).some(
      (s) => req.toLowerCase().includes(s) || s.includes(req.toLowerCase().split(' ')[0])
    )
  ).length;
  const matchScore = Math.max(
    55,
    Math.min(91, Math.round(primary.fitScore * 0.78 + ownedCount * 4))
  );

  const displayName = intake.name?.trim() || 'Candidate';

  return {
    id: `prism-${now.getTime()}`,
    generatedAt: now.toISOString(),
    intakeSnapshot: intake,
    matchScore,
    matchRationale: `${displayName}'s baseline in ${intake.currentSkills.slice(0, 4).join(', ')} aligns strongest with ${primary.arch.title} (${primary.fitScore}% fit) in ${intake.targetLocation || 'India / Global'}. Focusing your ${hrs} hrs/week on ${gap1} and ${gap2} with executable proof-of-work creates the fastest lift in interview readiness.`,
    careerPaths,
    skillGaps,
    roadmap,
    citations,
    careerCard: {
      targetRole: primary.arch.title,
      headline: `${displayName} — Aspiring ${primary.arch.title} (${intake.currentSkills.slice(0, 3).join(' · ')})`,
      resumeBullets: [
        `Applying ${intake.currentSkills.slice(0, 4).join(', ')} fundamentals toward ${primary.arch.roleCategory} projects aligned with ${primary.arch.title} requirements.`,
        `Actively executing a ${hrs} hr/week 90-day skill-bridge plan closing ${gap1} and ${gap2} with verifiable deliverables.`,
        `Focused on measurable engineering and portfolio proof in ${interestFocus} (${intake.targetLocation || 'India / Global'}).`,
      ],
      roadmapSummary: `90-day execution plan calibrated to ${hrs} hrs/week for ${primary.arch.title}: Foundation (${gap1}) -> Depth (${gap2} & ${gap3}) -> Launch (Mock Interviews & Targeted Applications).`,
      topVerifiedSkills: intake.currentSkills.slice(0, 6),
      matchScore,
    },
  };
}

export function evaluateLocalVivaAnswer(input: {
  question: string;
  fileRef: string;
  codeSnippet: string;
  answer: string;
}): { score: number; passed: boolean; feedback: string; tip: string } {
  const answer = input.answer.trim();
  const words = answer.split(/\s+/).filter(Boolean);
  const wordCount = words.length;

  const snippetTokens = Array.from(
    new Set(
      (input.codeSnippet.match(/\b[a-zA-Z_][a-zA-Z0-9_]{3,}\b/g) ?? []).filter(
        (tok) =>
          ![
            'const', 'return', 'function', 'import', 'export', 'async',
            'await', 'from', 'true', 'false', 'null', 'interface', 'type',
          ].includes(tok)
      )
    )
  );
  const lowerAns = answer.toLowerCase();
  const matchedSymbols = snippetTokens.filter((tok) => lowerAns.includes(tok.toLowerCase())).length;

  const hasEngineeringDepth =
    /error|edge|timeout|async|cache|index|scale|valid|schema|latency|memory|test|state|fallback|security|complexity|o\(|null|empty|retry|race|queue/i.test(
      answer
    );
  const hasTradeoffLanguage =
    /because|instead|trade-?off|prevent|avoid|ensure|so that|if |when |otherwise|bottleneck/i.test(
      answer
    );

  let score = 26;
  if (wordCount >= 12) score += 20;
  if (wordCount >= 25) score += 12;
  if (hasEngineeringDepth) score += 20;
  if (hasTradeoffLanguage) score += 10;
  if (matchedSymbols >= 1) score += 7;
  if (matchedSymbols >= 3) score += 5;

  if (wordCount < 8) {
    score = Math.min(42, wordCount * 5);
  }
  score = Math.max(15, Math.min(96, Math.round(score)));
  const passed = score >= 60;

  const feedback = passed
    ? `Strong technical defense for ${input.fileRef}: clear explanation of implementation reasoning${hasEngineeringDepth ? ' and edge-case/system considerations' : ''}${matchedSymbols > 0 ? ' referencing concrete symbols from the code' : ''}.`
    : `Needs deeper specificity on ${input.fileRef}: explain how the code handles failure modes, edge cases, or data-flow trade-offs in at least 2–3 concrete sentences.`;

  const tip = passed
    ? 'To hit 90+, mention concrete Big-O complexity or exact failure recovery behavior under load.'
    : 'Reference specific functions/variables from the snippet and explain one concrete edge case that could fail.';

  return { score, passed, feedback, tip };
}

export function compileLocalJdGap(input: {
  jobDescription: string;
  resumeText?: string;
  verifiedSkills: string[];
  selfReportedSkills: string[];
  completedDeliverables: string[];
}): JdGapAnalysis {
  const jd = input.jobDescription;
  const knownTerms = [
    'TypeScript', 'JavaScript', 'Python', 'Java', 'C++', 'Go', 'Rust',
    'React', 'Next.js', 'Vue', 'Angular', 'Tailwind', 'HTML', 'CSS',
    'Node.js', 'Express', 'FastAPI', 'Django', 'Spring Boot', 'REST API', 'GraphQL',
    'SQL', 'PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'Firebase',
    'Docker', 'Kubernetes', 'AWS', 'GCP', 'Azure', 'Linux', 'CI/CD', 'Git',
    'Vitest', 'Jest', 'Pytest', 'Playwright', 'Testing',
    'LLM', 'RAG', 'Machine Learning', 'PyTorch', 'TensorFlow', 'Pandas', 'Evaluation',
    'Figma', 'UX Research', 'Accessibility', 'Product Management', 'System Design',
  ];

  const found = knownTerms.filter((term) => {
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(^|[^a-zA-Z0-9])${escaped}([^a-zA-Z0-9]|$)`, 'i').test(jd);
  });
  const keywords =
    found.length > 0 ? found : ['TypeScript', 'SQL', 'REST API', 'Testing', 'Docker', 'Git'];

  const verifiedLower = new Set(input.verifiedSkills.map((s) => s.toLowerCase()));
  const selfLower = new Set(input.selfReportedSkills.map((s) => s.toLowerCase()));
  const resumeLower = (input.resumeText ?? '').toLowerCase();

  const matchedKeywords: JdGapAnalysis['matchedKeywords'] = [];
  const missingKeywords: JdGapAnalysis['missingKeywords'] = [];
  let weightedHits = 0;

  for (const kw of keywords) {
    const kLower = kw.toLowerCase();
    const isVerified = Array.from(verifiedLower).some(
      (v) => v.includes(kLower) || kLower.includes(v)
    );
    const isSelf =
      Array.from(selfLower).some((s) => s.includes(kLower) || kLower.includes(s)) ||
      (resumeLower.length > 10 && resumeLower.includes(kLower));

    if (isVerified) {
      matchedKeywords.push({ keyword: kw, status: 'verified' });
      weightedHits += 1.0;
    } else if (isSelf) {
      matchedKeywords.push({ keyword: kw, status: 'self-reported' });
      weightedHits += 0.55;
    } else {
      missingKeywords.push({
        keyword: kw,
        priority: missingKeywords.length < 2 ? 'critical' : 'high',
        reason: `Explicitly requested in target JD and not yet verified in your profile.`,
      });
    }
  }

  const hireabilityScore = Math.max(
    22,
    Math.min(96, Math.round((weightedHits / Math.max(1, keywords.length)) * 100))
  );
  const atsKeywordScore = Math.round((matchedKeywords.length / Math.max(1, keywords.length)) * 100);

  const roleLine =
    /(?:role|position|title)\s*:\s*([^\n]+)/i.exec(jd)?.[1]?.trim() ||
    jd
      .split('\n')
      .map((l) => l.trim())
      .find((l) => l.length > 4 && l.length < 80) ||
    'Target Role';
  const roleTitle = roleLine.slice(0, 72);

  const topMissing = missingKeywords.slice(0, 4);
  const fourWeekSprint = [1, 2, 3, 4].map((wk) => {
    const skill = topMissing[wk - 1]?.keyword ?? matchedKeywords[0]?.keyword ?? 'Automated Testing';
    return {
      week: wk,
      focus: skill,
      taskTitle: `Week ${wk} JD Sprint: Build & verify ${skill} deliverable`,
      deliverable: `Public repository proof demonstrating ${skill} aligned to ${roleTitle}`,
      estimatedHours: 6,
    };
  });

  const hasVerified = input.verifiedSkills.length > 0;
  const groundedSkill = hasVerified
    ? input.verifiedSkills[0]
    : input.selfReportedSkills[0] || 'core technical skills';
  const matchedSummary = matchedKeywords.slice(0, 3).map((m) => m.keyword).join(', ') || 'target role';
  const resumeBullets = (input.resumeText ?? '')
    .split('\n')
    .map((l) => l.replace(/^[-•*]\s*/, '').trim())
    .filter((l) => l.length > 18);

  const bulletDiffs: JdGapAnalysis['bulletDiffs'] = [
    {
      id: `diff-1-${Date.now()}`,
      original:
        resumeBullets[0] || 'Built software and technical projects using modern programming tools.',
      suggested: hasVerified
        ? `Applied PRISM-verified ${groundedSkill} skills to build tested, structured workflows matching ${matchedSummary} requirements.`
        : `Applied ${groundedSkill} fundamentals across hands-on workflows matching ${matchedSummary} requirements (pass Proof Studio to upgrade to Verified).`,
      reason: hasVerified
        ? 'Strictly grounded in an existing verified proof receipt without fabricating unbuilt sprint projects.'
        : 'Aligned with ATS vocabulary using only existing self-reported skills—no unbuilt work claimed.',
      groundedInVerifiedSkill: hasVerified,
      status: 'pending',
    },
    {
      id: `diff-2-${Date.now()}`,
      original: resumeBullets[1] || 'Completed coursework and technical assignments.',
      suggested:
        input.completedDeliverables.length > 0
          ? `Shipped ${input.completedDeliverables[0]} using ${input.selfReportedSkills.slice(0, 3).join(', ') || groundedSkill} with clear documentation and verification.`
          : `Developing portfolio implementations with ${input.selfReportedSkills.slice(0, 3).join(', ') || groundedSkill} aligned to ${roleTitle} expectations.`,
      reason:
        input.completedDeliverables.length > 0
          ? 'References an actual completed roadmap deliverable for truthful recruiter scannability.'
          : 'Stays 100% truthful while no completed deliverables are logged yet.',
      groundedInVerifiedSkill: false,
      status: 'pending',
    },
  ];

  return {
    id: `jd-${Date.now()}`,
    createdAt: new Date().toISOString(),
    roleTitle,
    companyName: 'Target Employer',
    hireabilityScore,
    atsKeywordScore,
    verdict:
      hireabilityScore >= 72
        ? 'Strong shortlist readiness—verify 1–2 remaining gaps in Proof Studio to stand out.'
        : 'Clear gap path compiled: verified proofs count 1.0x while self-reported claims count 0.55x.',
    matchedKeywords,
    missingKeywords,
    fourWeekSprint,
    bulletDiffs,
    sprintInjected: false,
  };
}

export function generateLocalParentBrief(input: {
  studentName: string;
  careerTitle: string;
  language: 'en' | 'hi' | 'te';
  parentConcern?: string;
  roiSummary: string;
}): ParentBriefResult {
  const { studentName, careerTitle, language, parentConcern, roiSummary } = input;
  const concernText =
    parentConcern?.trim() || 'Job security, tuition return on investment, and long-term stability';

  if (language === 'hi') {
    return {
      language: 'hi',
      careerTitle,
      headline: `${studentName} के लिए ${careerTitle} — माता-पिता हेतु स्पष्ट करियर और वित्तीय ब्रीफ`,
      summary: `${careerTitle} आज भारत और वैश्विक बाज़ार में एक मजबूत, कौशल-आधारित करियर विकल्प है। यह योजना केवल डिग्री के नाम पर नहीं, बल्कि सत्यापित कौशल (Verified Skills), व्यावहारिक प्रोजेक्ट्स और नियंत्रित शिक्षा खर्च पर आधारित है।`,
      financialSummary:
        roiSummary ||
        'कम शिक्षा ऋण और सरकारी/मेरिट विकल्पों के साथ 5–7 वर्षों के भीतर पूरा निवेश वसूल होने की मजबूत संभावना है।',
      jobSecurityNote:
        'हैदराबाद, बेंगलुरु, पुणे और वैश्विक टेक/प्रोडक्ट हब में प्रैक्टिकल पोर्टफोलियो और सत्यापित कौशल वाले उम्मीदवारों की निरंतर मांग है।',
      fearsAnswered: [
        {
          concern: concernText,
          response: `${studentName} ऐसे मुख्य कौशल विकसित कर रहे हैं जो बैकअप के रूप में सॉफ्टवेयर, डेटा एनालिटिक्स और अन्य स्थिर भूमिकाओं में भी सीधे काम आते हैं।`,
        },
        {
          concern: 'क्या प्रगति को हर महीने जांचा जा सकता है?',
          response: 'हाँ — 30, 60 और 90 दिन के मापने योग्य लक्ष्यों और Proof Studio सत्यापन रसीद से परिवार स्पष्ट प्रगति देख सकता है।',
        },
      ],
      howParentsCanHelp: [
        'हर सप्ताह नियमित अध्ययन और प्रोजेक्ट निर्माण के लिए शांत वातावरण व प्रोत्साहन दें।',
        'उच्च ऋण लेने से पहले सरकारी छात्रवृत्ति और आधिकारिक परीक्षा/कॉलेज पोर्टल की साथ मिलकर जाँच करें।',
        'हर 30 दिन में Proof Passport और पूरे हुए प्रोजेक्ट्स की समीक्षा करें।',
      ],
      honestRisks: [
        'केवल डिग्री या प्रमाणपत्र पर्याप्त नहीं है — नियमित व्यावहारिक प्रोजेक्ट्स और इंटरव्यू अभ्यास अनिवार्य है।',
      ],
      generatedAt: new Date().toISOString(),
    };
  }

  if (language === 'te') {
    return {
      language: 'te',
      careerTitle,
      headline: `అమ్మా, నాన్న — ${studentName} కోసం ${careerTitle} కెరీర్ & ఆర్థిక నివేదిక`,
      summary: `${careerTitle} అనేది హైదరాబాద్, బెంగళూరు మరియు అంతర్జాతీయ మార్కెట్‌లో బలమైన ఉద్యోగ అవకాశాలు ఉన్న కెరీర్ మార్గం. ఈ ప్రణాళిక కేవలం డిగ్రీ పేరుపై కాకుండా, నిరూపిత నైపుణ్యాలు (Verified Skills), ప్రాక్టికల్ ప్రాజెక్టులు మరియు బాధ్యతాయుతమైన ఫీజు ప్రణాళికపై ఆధారపడి ఉంటుంది.`,
      financialSummary:
        roiSummary ||
        'తక్కువ విద్యా రుణం మరియు మెరిట్/ప్రభుత్వ స్కాలర్‌షిప్‌ల ద్వారా 5–7 సంవత్సరాలలో పూర్తి ఫీజు ఖర్చు తిరిగి రావడానికి బలమైన అవకాశం ఉంది.',
      jobSecurityNote:
        'హైదరాబాద్, బెంగళూరు మరియు గ్లోబల్ కంపెనీలలో నిరూపిత ప్రాజెక్ట్ నైపుణ్యం (Verified Proof of Work) ఉన్న విద్యార్థులకు స్థిరమైన డిమాండ్ మరియు వేతన వృద్ధి ఉంటుంది.',
      fearsAnswered: [
        {
          concern: concernText,
          response: `${studentName} నేర్చుకునే ప్రధాన నైపుణ్యాలు సాఫ్ట్‌వేర్, డేటా అనలిటిక్స్ మరియు ఇతర స్థిరమైన ఉద్యోగ అవకాశాలకు కూడా సులభంగా ఉపయోగపడతాయి—కాబట్టి సురక్షితమైన బ్యాకప్ ఎప్పుడూ ఉంటుంది.`,
        },
        {
          concern: 'ప్రతి నెలా పురోగతిని తల్లిదండ్రులు ఎలా తెలుసుకోవచ్చు?',
          response: '30, 60, 90 రోజుల స్పష్టమైన లక్ష్యాలు మరియు Proof Studio వెరిఫికేషన్ ద్వారా అసలు పురోగతిని నేరుగా చూడవచ్చు.',
        },
      ],
      howParentsCanHelp: [
        'పరీక్షల మార్కులతో పాటు ప్రతి వారం నిర్మించే ప్రాక్టికల్ ప్రాజెక్టులను కూడా ప్రోత్సహించండి.',
        'అధిక రుణం తీసుకునే ముందు ప్రభుత్వ స్కాలర్‌షిప్‌లు మరియు అధికారిక కళాశాల ఫీజులను కలిసి పరిశీలించండి.',
        'ప్రతి 30 రోజులకు ఒకసారి పూర్తి చేసిన ప్రాజెక్ట్ మరియు Proof Passport ను కలిసి చూడండి.',
      ],
      honestRisks: [
        'కేవలం డిగ్రీ సర్టిఫికెట్ సరిపోదు — క్రమం తప్పకుండా ప్రాక్టికల్ ప్రాజెక్టులు మరియు మాక్ ఇంటర్వ్యూలు పూర్తి చేయాలి.',
      ],
      generatedAt: new Date().toISOString(),
    };
  }

  return {
    language: 'en',
    careerTitle,
    headline: `Parent Career & Financial Brief — ${studentName}’s Path into ${careerTitle}`,
    summary: `${careerTitle} combines active real-world hiring demand with measurable, portfolio-backed career progression. Rather than relying on expensive coaching or guesswork, ${studentName}'s plan tracks verified skills, concrete 30/60/90-day deliverables, and 10-year financial ROI.`,
    financialSummary:
      roiSummary ||
      'Prioritizing affordable high-ROI education paths and merit scholarships keeps education debt low and reaches financial break-even within 5–7 years.',
    jobSecurityNote:
      'Hiring teams across India and global hubs prioritize verifiable portfolio deliverables alongside degrees, giving disciplined candidates strong job security and salary progression.',
    fearsAnswered: [
      {
        concern: concernText,
        response: `Every core skill built in this plan transfers directly to adjacent stable roles (software engineering, analytics, or technical product tracks), ensuring ${studentName} always has a resilient safety net.`,
      },
      {
        concern: 'How do we verify real progress before graduation?',
        response:
          'PRISM tracks verified code/case proofs and 30/60/90-day shipped deliverables so progress is visible every single month.',
      },
    ],
    howParentsCanHelp: [
      'Support consistent weekly hands-on project hours alongside board or semester exams.',
      'Review official government scholarships and entrance dates together rather than relying on hearsay.',
      'Check the Proof Passport every 30 days to celebrate concrete shipped milestones.',
    ],
    honestRisks: [
      'A degree certificate alone is no longer enough—consistent portfolio execution and interview practice are essential.',
    ],
    generatedAt: new Date().toISOString(),
  };
}

export function generateLocalInterviewQuestions(input: {
  roleTitle: string;
  jobDescription?: string;
  verifiedSkills: string[];
}): InterviewQuestionItem[] {
  const role = input.roleTitle.trim() || 'Software Engineer';
  const topSkill = input.verifiedSkills[0] || 'your strongest technical skill';
  const secondSkill = input.verifiedSkills[1] || 'databases or system debugging';
  const jdNote = input.jobDescription?.trim()
    ? ' in the context of the target job description'
    : '';

  return [
    {
      id: 'q1',
      type: 'resume-probe',
      focusSkill: topSkill,
      question: `Walk me through your strongest project relevant to ${role}—what specific architectural decision did you make with ${topSkill}, and what broke first?`,
    },
    {
      id: 'q2',
      type: 'technical',
      focusSkill: secondSkill,
      question: `Imagine a core workflow in ${role} slows down 5x under real user traffic. How would you diagnose the bottleneck step by step using ${secondSkill}?`,
    },
    {
      id: 'q3',
      type: 'technical',
      focusSkill: 'Testing & Reliability',
      question: `How do you validate inputs, handle dependency failures, and test edge cases before shipping a feature for ${role}${jdNote}?`,
    },
    {
      id: 'q4',
      type: 'behavioral',
      focusSkill: 'Execution & Ownership',
      question:
        'Tell me about a time a deadline slipped or a teammate disagreed with your approach. How did you handle it and what changed?',
    },
    {
      id: 'q5',
      type: 'behavioral',
      focusSkill: '30-Day Impact',
      question: `If you joined a ${role} team on Monday, what would you focus on in your first 30 days to ship measurable value quickly?`,
    },
  ];
}

export function evaluateLocalInterviewAnswer(input: {
  roleTitle: string;
  question: string;
  answer: string;
  wpm: number;
  fillerCount: number;
}): {
  score: number;
  whatWorked: string;
  makeItStronger: string;
  modelTemplate: string;
} {
  const text = input.answer.trim();
  const words = text.split(/\s+/).filter(Boolean).length;

  const hasSituation = /\b(when|during|in my|while|project|internship|at|for a|built)\b/i.test(text);
  const hasAction =
    /\b(i built|i designed|i implemented|i optimized|i wrote|i debugged|i tested|i refactored|i led|i created|we built|i added)\b/i.test(
      text
    );
  const hasResult =
    /\b(\d+%|reduced|improved|increased|faster|ms|seconds|shipped|passed|deployed|saved|result|cut)\b/i.test(
      text
    );
  const hasTech =
    /\b(api|sql|index|cache|schema|test|async|latency|error|timeout|docker|react|typescript|python|trade-?off|benchmark|metric|user|design|query|log)\b/i.test(
      text
    );

  let rawScore = 3.5;
  if (words >= 25) rawScore += 1.5;
  if (words >= 55) rawScore += 1.0;
  if (hasSituation) rawScore += 0.9;
  if (hasAction) rawScore += 1.2;
  if (hasResult) rawScore += 1.1;
  if (hasTech) rawScore += 1.0;

  const pacePenalty = input.wpm > 175 || (input.wpm > 0 && input.wpm < 85) ? 0.4 : 0;
  const fillerPenalty = Math.min(1.2, input.fillerCount * 0.25);
  const score = Math.max(
    2.0,
    Math.min(9.6, Number((rawScore - pacePenalty - fillerPenalty).toFixed(1)))
  );

  const workedParts: string[] = [];
  if (hasAction) workedParts.push('clear first-person ownership');
  if (hasTech) workedParts.push(`concrete ${input.roleTitle} technical specifics`);
  if (hasResult) workedParts.push('measurable outcome');
  const paceNote =
    input.wpm >= 110 && input.wpm <= 165
      ? `steady speaking pace (${input.wpm} WPM)`
      : `measured delivery (${input.wpm || 120} WPM)`;

  const whatWorked =
    workedParts.length > 0
      ? `Strong elements: ${workedParts.join(', ')} with ${paceNote}.`
      : `Direct response (${words} words) with ${paceNote}—ready to layer in STAR specifics.`;

  const strengthenParts: string[] = [];
  if (!hasSituation) strengthenParts.push('open with 1 crisp sentence framing the situation/constraint');
  if (!hasResult) strengthenParts.push('quantify the outcome (latency, accuracy, tests passed, or user impact)');
  if (words < 35) strengthenParts.push('expand to ~60–90 words explaining one architectural trade-off');
  if (input.fillerCount >= 3) strengthenParts.push(`pause silently instead of filler words (${input.fillerCount} detected)`);
  if (strengthenParts.length === 0) {
    strengthenParts.push('briefly mention one alternative approach you considered and why you rejected it');
  }
  const makeItStronger =
    strengthenParts[0].charAt(0).toUpperCase() + strengthenParts.join('; ').slice(1) + '.';

  const modelTemplate = `[Adapt with your real facts for ${input.roleTitle}] Situation: In [your real project], we faced [specific bottleneck/constraint]. Task: I needed to [concrete target]. Action: I implemented [specific technical choice] and validated edge cases using [tests/metrics]. Result: This improved [your measured metric] while avoiding [trade-off].`;

  return {
    score,
    whatWorked,
    makeItStronger,
    modelTemplate,
  };
}

export function scanLocalOpportunities(input: {
  roleTitle: string;
  educationStage: string;
  location: string;
  skills: string[];
}): OpportunityItem[] {
  const isSchool = input.educationStage === 'high-school';
  const now = Date.now();
  const inDays = (d: number) => new Date(now + d * 86400000).toISOString().slice(0, 10);
  const topSkill = input.skills[0] || 'Core Foundations';

  if (isSchool) {
    return [
      {
        id: `opp-school-1-${now}`,
        title: 'INSPIRE Awards – MANAK (DST Innovation Challenge)',
        organization: 'Dept. of Science & Technology, Govt. of India',
        kind: 'competition',
        matchScore: 93,
        deadline: inDays(28),
        eligibilityNote: `Class 6–10 & school innovators (${input.location || 'India'})`,
        officialUrl: 'https://www.inspireawards-dst.gov.in/',
        sourceType: 'curated-verified',
        whyItMatches: `Ideal verified portfolio milestone for ${input.roleTitle} with zero coaching cost.`,
      },
      {
        id: `opp-school-2-${now}`,
        title: 'National Scholarship Portal (Pre/Post-Matric Merit Track)',
        organization: 'Government of India (NSP)',
        kind: 'scholarship',
        matchScore: 90,
        deadline: inDays(42),
        eligibilityNote: 'Class 10–12 merit students across India',
        officialUrl: 'https://scholarships.gov.in/',
        sourceType: 'curated-verified',
        whyItMatches: 'Directly lowers education outlay in your 10-year financial ROI model.',
      },
      {
        id: `opp-school-3-${now}`,
        title: 'Atal Tinkering Lab / National Youth Innovation Showcase',
        organization: 'AIM / NITI Aayog',
        kind: 'hackathon',
        matchScore: 87,
        deadline: inDays(34),
        eligibilityNote: 'High school students (individual or school teams)',
        officialUrl: 'https://aim.gov.in/',
        sourceType: 'curated-verified',
        whyItMatches: `Hands-on prototype showcase strengthening your ${topSkill} foundation.`,
      },
    ];
  }

  return [
    {
      id: `opp-ug-1-${now}`,
      title: 'Smart India Hackathon (SIH) Software & AI Track',
      organization: 'AICTE / Ministry of Education',
      kind: 'hackathon',
      matchScore: 92,
      deadline: inDays(24),
      eligibilityNote: 'Undergraduate & Graduate college students (team of 6)',
      officialUrl: 'https://www.sih.gov.in/',
      sourceType: 'curated-verified',
      whyItMatches: `High-credibility national problem-solving credential directly supporting ${input.roleTitle}.`,
    },
    {
      id: `opp-ug-2-${now}`,
      title: 'Google Summer of Code (GSoC) Open-Source Contributor Track',
      organization: 'Google Open Source',
      kind: 'open-source',
      matchScore: 89,
      deadline: inDays(48),
      eligibilityNote: '18+ students & beginner open-source contributors (Remote Global)',
      officialUrl: 'https://summerofcode.withgoogle.com/',
      sourceType: 'curated-verified',
      whyItMatches: `Rewards real public GitHub PRs in ${topSkill} and builds verified code proof.`,
    },
    {
      id: `opp-ug-3-${now}`,
      title: `${input.roleTitle} Internship & Early-Career Openings`,
      organization: 'Product Startups & GCC Hubs (Hyderabad / Bengaluru / Remote)',
      kind: 'internship',
      matchScore: 88,
      deadline: inDays(18),
      eligibilityNote: `Pre-final / Final year & strong portfolio builders (${input.location || 'India / Remote'})`,
      officialUrl: 'https://wellfound.com/jobs',
      sourceType: 'curated-verified',
      whyItMatches: `Directly aligned to your verified proofs and 90-day ${input.roleTitle} roadmap.`,
    },
    {
      id: `opp-ug-4-${now}`,
      title: 'MLH Global Hack Week & Open-Source Fellowship',
      organization: 'Major League Hacking',
      kind: 'hackathon',
      matchScore: 84,
      deadline: inDays(14),
      eligibilityNote: 'Students & early-career builders worldwide (Remote)',
      officialUrl: 'https://mlh.io/seasons/2026/events',
      sourceType: 'curated-verified',
      whyItMatches: 'Fast 1-week sprint to ship a public portfolio artifact and verify a gap skill.',
    },
  ];
}

export function runLocalCopilot(input: {
  question: string;
  contextSummary: string;
}): string {
  const q = input.question.toLowerCase();
  const ctx = input.contextSummary || '';
  const roleMatch = /Target Role:\s*([^|\n]+)/i.exec(ctx)?.[1]?.trim();
  const readinessMatch = /Composite Readiness:\s*(\d+\/100)/i.exec(ctx)?.[1]?.trim();
  const gapMatch = /Skill Gaps:\s*([^\n]+)/i.exec(ctx)?.[1]?.trim();
  const appMatch = /Applications:\s*([^\n]+)/i.exec(ctx)?.[1]?.trim();

  if (q.includes('readiness') || q.includes('score') || q.includes('fastest')) {
    return `Your live Readiness Index is ${readinessMatch || 'active in Command Center'}. Fastest score lift:\n1. Mint 1 verified badge in Proof Studio (+7 to +10 pts — verified skills earn full 1.0x weight).\n2. Compile a real job description in JD & ATS Studio and inject the 4-week gap sprint.\n3. Check off your next Day-30 task in GPS Roadmap and complete one timed Interview Lab round.`;
  }
  if (q.includes('pivot') || q.includes('switch') || q.includes('stay')) {
    return `Before pivoting away from ${roleMatch || 'your current track'}, open Skill Graph → What-If Career Pivot Simulator to check exact skill transferability and weeks required at your weekly hour budget. If transferability is ≥60% and the 10-year INR break-even in Test & ROI beats your current track, run a 3-Minute Test Drive first—otherwise finish your current Day-30 proof deliverable before switching.`;
  }
  if (q.includes('deadline') || q.includes('assessment') || q.includes('interview') || q.includes('prep')) {
    return `Fast prep plan${appMatch && appMatch !== 'None tracked' ? ` for your tracked pipeline (${appMatch.split(';')[0]})` : ''}:\n1. Open Market & Kanban → Kanban and click "Open 48-Hr Cram Brief" on any Assessment/Interview card.\n2. Run 2 targeted questions in Interview Lab aiming for 120–150 WPM and clear STAR results.\n3. Export your Proof Passport so recruiters see verified receipt hashes separately from self-reported skills.`;
  }
  if (q.includes('focus') || q.includes('week') || q.includes('today')) {
    return `Action plan for ${roleMatch || 'your active path'} (${readinessMatch || 'PRISM OS v2'}):\n1. Clear any slipped milestone using GPS Roadmap → Approve New Route.\n2. Spend one focused 45–60 min block closing your top gap (${gapMatch?.split(',')[0] || 'Critical Skill Gap'}).\n3. Pass 1 automated challenge in Proof Studio so your Verified Proof Ledger and JD Hireability both rise immediately.`;
  }

  return `Using your live workspace (${roleMatch || 'PRISM CareerOS v2.0'} · Readiness ${readinessMatch || 'active'}):\n• Immediate move: Open Command Center → Plan My Day and pick your available time block (15m / 30m / 1h / 2h).\n• Fastest credibility lift: Verify one core skill in Proof Studio (isolated code tests or real GitHub viva) and paste a live job description in JD & ATS Studio.\n• Ask me specifically about raising your Readiness Score, pivoting roles, or prepping for an upcoming deadline.`;
}
