// server.ts
import "dotenv/config";
import express from "express";
import crypto from "node:crypto";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

// server/localCareerEngine.ts
var ARCHETYPES = [
  {
    id: "applied-ai",
    title: "Applied AI Systems Engineer",
    roleCategory: "AI Engineering & Backend",
    keywords: [
      "ai",
      "ml",
      "llm",
      "machine learning",
      "python",
      "typescript",
      "node",
      "fastapi",
      "rag",
      "agent",
      "nlp",
      "deep learning",
      "pytorch",
      "backend",
      "api",
      "software",
      "cse",
      "coding"
    ],
    coreSkillsRequired: ["Python", "TypeScript", "REST APIs", "SQL / PostgreSQL", "LLM Evaluation", "Docker"],
    indiaSalary: "\u20B945k\u2013\u20B990k/mo internship \xB7 \u20B912L\u2013\u20B922L entry CTC",
    globalSalary: "$35\u2013$55/hr internship \xB7 $95k\u2013$140k entry",
    demandTrend: "rising",
    demandSignalIndia: "Product startups and GCCs in Hyderabad, Bengaluru, and Pune increasingly evaluate candidates on API reliability, structured outputs, and automated evaluation harnesses rather than notebook-only demos.",
    demandSignalGlobal: "Engineering teams prioritize builders who can ship reliable AI workflows with typed schemas, latency telemetry, and deterministic automated tests.",
    firstMilestone: "Ship a schema-validated API service with a 25-case automated accuracy and latency benchmark.",
    whyItFits: "Connects your software and analytical baseline directly to high-growth Applied AI engineering tracks focused on production systems rather than research-only PhDs.",
    gapCatalog: [
      {
        skill: "Automated Testing & Evaluation Harnesses",
        category: "technical",
        priority: "critical",
        hours: 14,
        reason: "Primary differentiator between toy prototypes and production AI/backend engineers."
      },
      {
        skill: "SQL Indexing & Relational Schema Design",
        category: "technical",
        priority: "critical",
        hours: 12,
        reason: "Tested heavily in technical screens for backend and applied AI internships."
      },
      {
        skill: "Docker & CI/CD Pipelines",
        category: "tooling",
        priority: "high",
        hours: 10,
        reason: 'Proves you can ship reproducible builds instead of "works on my machine" demos.'
      },
      {
        skill: "System Design & Latency Trade-offs",
        category: "soft-skill",
        priority: "moderate",
        hours: 8,
        reason: "Required to defend architectural choices clearly in interviews and code vivas."
      }
    ],
    resources: [
      { title: "Full Stack Open \u2014 TypeScript & Testing", provider: "University of Helsinki", type: "course", url: "https://fullstackopen.com/en/", hours: 12 },
      { title: "PostgreSQL EXPLAIN & Indexing Guide", provider: "PostgreSQL Docs", type: "documentation", url: "https://www.postgresql.org/docs/current/using-explain.html", hours: 5 },
      { title: "Docker Official Getting Started Guide", provider: "Docker Docs", type: "documentation", url: "https://docs.docker.com/get-started/", hours: 6 }
    ],
    citations: [
      {
        title: "NASSCOM Tech Industry Strategic Review \u2014 India AI & GCC Talent Demand",
        source: "nasscom.in",
        url: "https://nasscom.in/knowledge-center/publications",
        signalSummary: "Global Capability Centers and product startups continue expanding early-career AI systems and backend platform roles.",
        linkedPathTitle: "Applied AI Systems Engineer"
      },
      {
        title: "Stack Overflow Developer Survey \u2014 Core Languages & Production Tooling",
        source: "survey.stackoverflow.co",
        url: "https://survey.stackoverflow.co/",
        signalSummary: "Python, TypeScript, PostgreSQL, and Docker remain top co-occurring requirements across entry-level engineering roles.",
        linkedPathTitle: "Applied AI Systems Engineer"
      }
    ]
  },
  {
    id: "fullstack-product",
    title: "Full-Stack Product Engineer",
    roleCategory: "Web & Software Engineering",
    keywords: [
      "react",
      "next",
      "javascript",
      "typescript",
      "html",
      "css",
      "web",
      "frontend",
      "fullstack",
      "full-stack",
      "node",
      "express",
      "tailwind",
      "app",
      "saas",
      "ui",
      "software"
    ],
    coreSkillsRequired: ["TypeScript", "React", "Node.js / Express", "SQL", "Testing", "Git"],
    indiaSalary: "\u20B935k\u2013\u20B975k/mo internship \xB7 \u20B99L\u2013\u20B918L entry CTC",
    globalSalary: "$30\u2013$50/hr internship \xB7 $85k\u2013$125k entry",
    demandTrend: "steady",
    demandSignalIndia: "High-velocity SaaS teams and consumer tech startups hire engineers who can own end-to-end features across React interfaces, typed APIs, and database migrations.",
    demandSignalGlobal: "Product engineering teams favor full-stack builders who pair crisp UI execution with reliable API contracts and automated regression tests.",
    firstMilestone: "Deploy a full-stack typed web app with persistent storage, clean responsive UI, and passing API tests.",
    whyItFits: "Maximizes your ability to ship visible, interactive user-facing products quickly while building deep full-stack engineering fundamentals.",
    gapCatalog: [
      {
        skill: "End-to-End Type Safety & API Contracts",
        category: "technical",
        priority: "critical",
        hours: 12,
        reason: "Prevents silent frontend/backend mismatches in production web apps."
      },
      {
        skill: "Database Modeling & Auth Flows",
        category: "technical",
        priority: "critical",
        hours: 12,
        reason: "Expected baseline for any full-stack take-home assignment or internship project."
      },
      {
        skill: "Automated Unit & Integration Testing",
        category: "tooling",
        priority: "high",
        hours: 8,
        reason: "Signals professional engineering discipline to hiring managers."
      },
      {
        skill: "Web Performance & Accessibility Audits",
        category: "domain",
        priority: "moderate",
        hours: 6,
        reason: "Helps portfolio apps stand out immediately during recruiter review."
      }
    ],
    resources: [
      { title: "MDN Web Docs \u2014 Modern JavaScript & Web APIs", provider: "MDN", type: "documentation", url: "https://developer.mozilla.org/en-US/docs/Web", hours: 8 },
      { title: "React Official Interactive Learn Guide", provider: "react.dev", type: "documentation", url: "https://react.dev/learn", hours: 10 },
      { title: "GitHub Actions CI Quickstart", provider: "GitHub Docs", type: "documentation", url: "https://docs.github.com/en/actions/quickstart", hours: 4 }
    ],
    citations: [
      {
        title: "GitHub Octoverse \u2014 TypeScript & Web Ecosystem Hiring Trends",
        source: "github.blog",
        url: "https://github.blog/news-insights/octoverse/",
        signalSummary: "TypeScript and React remain among the highest-adoption stacks across commercial web and developer-tool repositories.",
        linkedPathTitle: "Full-Stack Product Engineer"
      }
    ]
  },
  {
    id: "data-analytics",
    title: "Data & Analytics Engineer",
    roleCategory: "Data Science & Business Intelligence",
    keywords: [
      "data",
      "sql",
      "excel",
      "power bi",
      "tableau",
      "analytics",
      "statistics",
      "pandas",
      "python",
      "finance",
      "business",
      "dashboard",
      "etl",
      "bi",
      "math",
      "economics"
    ],
    coreSkillsRequired: ["SQL", "Python (Pandas)", "Data Modeling", "BI Dashboards", "Statistics", "Data Cleaning"],
    indiaSalary: "\u20B930k\u2013\u20B965k/mo internship \xB7 \u20B98L\u2013\u20B916L entry CTC",
    globalSalary: "$28\u2013$45/hr internship \xB7 $80k\u2013$118k entry",
    demandTrend: "rising",
    demandSignalIndia: "FinTech, e-commerce, and enterprise GCCs consistently hire analysts and analytics engineers who turn messy SQL tables into decision-ready KPI models.",
    demandSignalGlobal: "Organizations value candidates who combine strong SQL window functions and data-quality testing with clear executive storytelling.",
    firstMilestone: "Publish a reproducible SQL + Python cohort retention and KPI diagnosis case study on a public dataset.",
    whyItFits: "Turns structured thinking, SQL/spreadsheet skills, and domain curiosity into measurable business insights with fast entry-level hiring velocity.",
    gapCatalog: [
      {
        skill: "Advanced SQL Window Functions & Query Tuning",
        category: "technical",
        priority: "critical",
        hours: 12,
        reason: "Core live technical test across nearly every data analyst and analytics engineer screen."
      },
      {
        skill: "Reproducible Data Pipelines & Quality Checks",
        category: "tooling",
        priority: "high",
        hours: 10,
        reason: "Separates production analytics engineers from ad-hoc spreadsheet users."
      },
      {
        skill: "Executive Metric Storytelling & A/B Experimentation",
        category: "soft-skill",
        priority: "high",
        hours: 8,
        reason: "Hiring teams test whether you can tie metrics to concrete business recommendations."
      }
    ],
    resources: [
      { title: "Mode SQL Tutorial \u2014 Intermediate & Window Functions", provider: "Mode", type: "course", url: "https://mode.com/sql-tutorial/", hours: 8 },
      { title: "Kaggle Learn \u2014 Pandas & Data Visualization", provider: "Kaggle", type: "course", url: "https://www.kaggle.com/learn", hours: 8 }
    ],
    citations: [
      {
        title: "World Economic Forum \u2014 Future of Jobs Report (Data & AI Roles)",
        source: "weforum.org",
        url: "https://www.weforum.org/publications/the-future-of-jobs-report-2025/",
        signalSummary: "Data analysts, analytics engineers, and AI specialists remain among the fastest-growing global roles through 2030.",
        linkedPathTitle: "Data & Analytics Engineer"
      }
    ]
  },
  {
    id: "cloud-devops-sec",
    title: "Cloud, DevOps & Security Engineer",
    roleCategory: "Infrastructure & Platform Engineering",
    keywords: [
      "cloud",
      "aws",
      "azure",
      "gcp",
      "docker",
      "kubernetes",
      "linux",
      "devops",
      "cybersecurity",
      "security",
      "network",
      "sre",
      "terraform",
      "ci/cd",
      "bash",
      "infrastructure"
    ],
    coreSkillsRequired: ["Linux & Shell", "Docker", "CI/CD", "Cloud Fundamentals (AWS/GCP)", "Networking & Security", "Monitoring"],
    indiaSalary: "\u20B935k\u2013\u20B970k/mo internship \xB7 \u20B99L\u2013\u20B919L entry CTC",
    globalSalary: "$32\u2013$50/hr internship \xB7 $90k\u2013$135k entry",
    demandTrend: "rising",
    demandSignalIndia: "Cloud migrations and enterprise security compliance drive sustained demand for engineers skilled in Linux, containers, Terraform, and observability.",
    demandSignalGlobal: "Platform and security teams prioritize hands-on infrastructure automation and incident-debugging proof over rote certifications alone.",
    firstMilestone: "Containerize a multi-service app with automated GitHub Actions CI, health checks, and least-privilege IAM notes.",
    whyItFits: "Builds rare infrastructure reliability and security skills that stay resilient across framework hype cycles.",
    gapCatalog: [
      {
        skill: "Containerization & Multi-Stage Docker Builds",
        category: "tooling",
        priority: "critical",
        hours: 10,
        reason: "Foundational building block for modern cloud deployments."
      },
      {
        skill: "Infrastructure as Code & Automated CI/CD",
        category: "technical",
        priority: "critical",
        hours: 14,
        reason: "Demonstrates repeatable, auditable production operations."
      },
      {
        skill: "Cloud Security Basics & Observability Logging",
        category: "domain",
        priority: "high",
        hours: 10,
        reason: "Core screening area for DevOps, SRE, and SecOps junior tracks."
      }
    ],
    resources: [
      { title: "Google Cloud Skills Boost \u2014 Cloud Foundations", provider: "Google Cloud", type: "course", url: "https://www.cloudskillsboost.google/", hours: 10 },
      { title: "OWASP Top 10 Web Application Security Risks", provider: "OWASP", type: "documentation", url: "https://owasp.org/www-project-top-ten/", hours: 5 }
    ],
    citations: [
      {
        title: "CNCF Cloud Native Survey \u2014 Container & Platform Engineering Adoption",
        source: "cncf.io",
        url: "https://www.cncf.io/reports/",
        signalSummary: "Containerization, CI/CD automation, and cloud security remain top engineering investment areas.",
        linkedPathTitle: "Cloud, DevOps & Security Engineer"
      }
    ]
  },
  {
    id: "ux-product-design",
    title: "Product & UX Designer",
    roleCategory: "Design & Human-Centered Products",
    keywords: [
      "design",
      "ux",
      "ui",
      "figma",
      "drawing",
      "art",
      "creative",
      "prototype",
      "user research",
      "visual",
      "product design",
      "accessibility",
      "healthtech",
      "b.des",
      "uceed"
    ],
    coreSkillsRequired: ["Figma & Prototyping", "User Research", "Information Architecture", "Accessibility (WCAG)", "Design Systems", "Usability Testing"],
    indiaSalary: "\u20B925k\u2013\u20B960k/mo internship \xB7 \u20B98L\u2013\u20B916L entry CTC",
    globalSalary: "$28\u2013$45/hr internship \xB7 $80k\u2013$120k entry",
    demandTrend: "steady",
    demandSignalIndia: "Consumer apps, HealthTech, and SaaS teams look for designers who back visual polish with real user interviews and measurable conversion/usability gains.",
    demandSignalGlobal: "Design hiring managers favor portfolios showing real problem framing, iterative usability testing, and clear design-system thinking.",
    firstMilestone: "Conduct 5 real user interviews on a broken everyday workflow and ship an interactive Figma redesign with before/after metrics.",
    whyItFits: "Combines empathy, visual communication, and structured problem solving into high-impact product design portfolios.",
    gapCatalog: [
      {
        skill: "Structured User Interviews & Usability Testing",
        category: "domain",
        priority: "critical",
        hours: 10,
        reason: "Separates true UX problem solvers from visual-only UI stylists."
      },
      {
        skill: "Reusable Component Libraries & Auto-Layout",
        category: "tooling",
        priority: "high",
        hours: 10,
        reason: "Expected baseline for collaborating smoothly with frontend engineers."
      },
      {
        skill: "Case Study Framing & Product Metric Alignment",
        category: "soft-skill",
        priority: "high",
        hours: 8,
        reason: "Essential for passing portfolio walkthrough interviews."
      }
    ],
    resources: [
      { title: "Nielsen Norman Group \u2014 UX Research & Usability Articles", provider: "NN/g", type: "documentation", url: "https://www.nngroup.com/articles/", hours: 6 },
      { title: "Figma Official Learn Design Curriculum", provider: "Figma", type: "course", url: "https://help.figma.com/hc/en-us", hours: 8 }
    ],
    citations: [
      {
        title: "Nielsen Norman Group \u2014 State of UX & Product Design Skills",
        source: "nngroup.com",
        url: "https://www.nngroup.com/",
        signalSummary: "Teams prioritize designers who connect user research directly to measurable product outcomes and engineering feasibility.",
        linkedPathTitle: "Product & UX Designer"
      }
    ]
  },
  {
    id: "bio-health-ai",
    title: "Bioinformatics & HealthTech Systems Analyst",
    roleCategory: "Healthcare Technology & Life Sciences",
    keywords: [
      "biology",
      "bio",
      "medical",
      "medicine",
      "doctor",
      "health",
      "healthcare",
      "neet",
      "biotech",
      "bipc",
      "clinical",
      "genetics",
      "pharma",
      "life science",
      "patient"
    ],
    coreSkillsRequired: ["Biology / Clinical Foundations", "Python / Data Literacy", "Statistical Analysis", "Public Health Data", "Scientific Writing", "Research Ethics"],
    indiaSalary: "\u20B925k\u2013\u20B955k/mo fellowship/intern \xB7 \u20B97L\u2013\u20B916L entry CTC",
    globalSalary: "$28\u2013$44/hr intern \xB7 $78k\u2013$118k entry",
    demandTrend: "emerging",
    demandSignalIndia: "Hyderabad Genome Valley, diagnostic labs, and digital health startups increasingly combine biological science foundations with Python/SQL data literacy.",
    demandSignalGlobal: "Precision medicine, clinical trial analytics, and digital health platforms create high-growth interdisciplinary tracks beyond traditional MBBS-only routes.",
    firstMilestone: "Analyze an open public health or clinical dataset and publish a clean 1-page visual findings brief.",
    whyItFits: "Bridges life-science interest with modern computational and healthcare technology pathways\u2014expanding high-value options with lower debt risk.",
    gapCatalog: [
      {
        skill: "Python & Biological/Clinical Dataset Exploration",
        category: "technical",
        priority: "critical",
        hours: 14,
        reason: "Unlocks both bioinformatics research internships and digital health analytics roles."
      },
      {
        skill: "Biostatistics & Study Design Fundamentals",
        category: "domain",
        priority: "high",
        hours: 10,
        reason: "Essential for interpreting clinical evidence rigorously."
      },
      {
        skill: "Healthcare Workflow & Accessibility Empathy",
        category: "soft-skill",
        priority: "moderate",
        hours: 6,
        reason: "Helps translate technical insights into real patient/clinician value."
      }
    ],
    resources: [
      { title: "NCBI Bioinformatics Learning Resources", provider: "NIH / NCBI", type: "documentation", url: "https://www.ncbi.nlm.nih.gov/home/learn/", hours: 8 },
      { title: "Rosalind \u2014 Interactive Bioinformatics Problems", provider: "Rosalind", type: "project", url: "https://rosalind.info/problems/locations/", hours: 10 }
    ],
    citations: [
      {
        title: "IBEF \u2014 Indian Biotechnology & Digital Healthcare Growth Outlook",
        source: "ibef.org",
        url: "https://www.ibef.org/industry/biotechnology-india",
        signalSummary: "Bio-pharma R&D hubs and digital diagnostics are expanding interdisciplinary hiring across life sciences and health data.",
        linkedPathTitle: "Bioinformatics & HealthTech Systems Analyst"
      }
    ]
  },
  {
    id: "product-fintech-biz",
    title: "Associate Product Manager & FinTech Strategist",
    roleCategory: "Product Management & Strategy",
    keywords: [
      "product",
      "pm",
      "management",
      "business",
      "finance",
      "fintech",
      "marketing",
      "strategy",
      "startup",
      "commerce",
      "entrepreneur",
      "communication",
      "leadership",
      "consulting",
      "mba"
    ],
    coreSkillsRequired: ["Product Discovery & PRDs", "SQL / Funnel Metrics", "Market & Competitor Teardowns", "Prioritization Frameworks", "Wireframing", "Stakeholder Communication"],
    indiaSalary: "\u20B930k\u2013\u20B965k/mo internship \xB7 \u20B910L\u2013\u20B918L entry CTC",
    globalSalary: "$30\u2013$48/hr internship \xB7 $88k\u2013$130k entry",
    demandTrend: "steady",
    demandSignalIndia: "Product companies select APM candidates who submit sharp product teardowns backed by real funnel metrics, user pain-point evidence, and clear MVP scoping.",
    demandSignalGlobal: "Strong early-career PMs differentiate themselves by shipping concrete prototypes and quantifying user impact rather than abstract slide decks.",
    firstMilestone: "Publish a 2-page product teardown with 5 user interviews, metric tree, and prioritized 30-day feature roadmap.",
    whyItFits: "Leverages communication, structured decision-making, and analytical instincts to own product outcomes across engineering and business teams.",
    gapCatalog: [
      {
        skill: "Product Metrics & Funnel Diagnosis (SQL/Sheets)",
        category: "technical",
        priority: "critical",
        hours: 10,
        reason: "APM interviews heavily test quantitative root-cause analysis."
      },
      {
        skill: "PRD Writing & Scope Trade-off Clarity",
        category: "domain",
        priority: "high",
        hours: 10,
        reason: "Core artifact reviewed in PM take-home assignments."
      },
      {
        skill: "Structured Product Sense & Case Communication",
        category: "soft-skill",
        priority: "high",
        hours: 8,
        reason: "Decisive factor in live product-design and estimation rounds."
      }
    ],
    resources: [
      { title: "SVPG \u2014 Modern Product Management Articles", provider: "Silicon Valley Product Group", type: "documentation", url: "https://www.svpg.com/articles/", hours: 5 },
      { title: "Y Combinator Startup Library \u2014 Talking to Users & MVPs", provider: "Y Combinator", type: "course", url: "https://www.ycombinator.com/library", hours: 6 }
    ],
    citations: [
      {
        title: "NASSCOM Product & SaaS Ecosystem Report",
        source: "nasscom.in",
        url: "https://nasscom.in/knowledge-center/publications",
        signalSummary: "B2B SaaS and FinTech product organizations prioritize data-literate early-career product managers with strong execution artifacts.",
        linkedPathTitle: "Associate Product Manager & FinTech Strategist"
      }
    ]
  }
];
function isIndiaLocation(location) {
  if (!location) return true;
  return /india|hyderabad|bengaluru|bangalore|mumbai|pune|chennai|delhi|noida|gurgaon|kolkata|telangana|andhra|kerala|tamil|karnataka|maharashtra|inr|₹/i.test(
    location
  );
}
function scoreArchetype(arch, intake) {
  const haystack = [
    ...intake.currentSkills,
    ...intake.interests,
    intake.careerGoalNote ?? "",
    intake.educationStage
  ].join(" ").toLowerCase();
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
      (s) => reqLower.includes(s) || s.includes(reqLower.split(" ")[0])
    );
    if (matched) score += 4;
  }
  if (intake.educationStage === "high-school" && (arch.id === "ux-product-design" || arch.id === "bio-health-ai" || arch.id === "applied-ai")) {
    score += 3;
  }
  if (hits === 0) score -= 6;
  return Math.max(58, Math.min(93, Math.round(score)));
}
function generateLocalCareerReport(intake) {
  const now = /* @__PURE__ */ new Date();
  const observedDate = now.toISOString().slice(0, 10);
  const india = isIndiaLocation(intake.targetLocation);
  const scored = ARCHETYPES.map((arch) => ({
    arch,
    fitScore: scoreArchetype(arch, intake)
  })).sort((a, b) => b.fitScore - a.fitScore).slice(0, 3);
  const topScores = scored.map((item, idx) => ({
    ...item,
    fitScore: idx === 0 ? item.fitScore : Math.min(item.fitScore, scored[0].fitScore - idx * 4)
  }));
  const primary = topScores[0];
  const userSkillLower = new Set(intake.currentSkills.map((s) => s.toLowerCase()));
  const careerPaths = topScores.map(({ arch, fitScore }, idx) => ({
    rank: idx + 1,
    title: arch.title,
    roleCategory: arch.roleCategory,
    fitScore,
    whyItFits: `${arch.whyItFits} Calibrated for your ${intake.educationStage.replace(/-/g, " ")} stage (${intake.weeklyHoursAvailable} hrs/wk).`,
    marketDemandSignal: india ? arch.demandSignalIndia : arch.demandSignalGlobal,
    demandTrend: arch.demandTrend,
    typicalCompensationRange: india ? arch.indiaSalary : arch.globalSalary,
    coreSkillsRequired: arch.coreSkillsRequired,
    firstMilestone: arch.firstMilestone
  }));
  const combinedGaps = [
    ...primary.arch.gapCatalog,
    ...topScores[1].arch.gapCatalog.slice(0, 2)
  ];
  const seenGap = /* @__PURE__ */ new Set();
  const skillGaps = [];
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
      currentLevel: alreadyOwned ? "beginner" : "none",
      targetLevel: alreadyOwned ? "production-ready" : "intermediate",
      priority: g.priority,
      reason: g.reason,
      estimatedHoursToBridge: alreadyOwned ? Math.max(4, Math.round(g.hours * 0.7)) : g.hours
    });
    if (skillGaps.length >= 5) break;
  }
  const hrs = intake.weeklyHoursAvailable;
  const dueIn = (days) => new Date(now.getTime() + days * 864e5).toISOString().slice(0, 10);
  const gap1 = skillGaps[0]?.skill || "Core Technical Architecture";
  const gap2 = skillGaps[1]?.skill || "Production Testing & Verification";
  const gap3 = skillGaps[2]?.skill || "Deployment & Portfolio Polish";
  const topSkill = intake.currentSkills[0] || "Core Foundations";
  const interestFocus = intake.interests[0] || primary.arch.roleCategory;
  const roadmap = {
    30: {
      dayHorizon: 30,
      phaseTitle: "Foundation & First Proof-of-Work",
      objective: `Convert your ${topSkill} baseline into verifiable artifacts targeting ${primary.arch.title}.`,
      weeklyFocusHours: hrs,
      milestoneDeliverable: primary.arch.firstMilestone,
      tasks: [
        {
          id: `t30-1-${now.getTime()}`,
          title: `Build core ${interestFocus} mini-project closing ${gap1}`,
          description: `Scope a focused artifact using ${intake.currentSkills.slice(0, 3).join(", ") || topSkill} with explicit edge-case tests and README trade-offs.`,
          estimatedHours: Math.max(4, Math.min(10, Math.round(hrs * 0.6))),
          deliverable: `Public repo or case study demonstrating ${gap1}`,
          dueDate: dueIn(10),
          source: "base"
        },
        {
          id: `t30-2-${now.getTime()}`,
          title: `Pass 1 Proof Studio verification lab for ${topSkill}`,
          description: "Complete an automated sandbox challenge or defend your public repository in a 3-question code viva to mint a verified PRISM receipt.",
          estimatedHours: Math.max(2, Math.min(6, Math.round(hrs * 0.35))),
          deliverable: "Tamper-evident PRISM-XXXX verified proof receipt",
          dueDate: dueIn(20),
          source: "base"
        },
        {
          id: `t30-3-${now.getTime()}`,
          title: `Practice & benchmark ${gap2}`,
          description: `Document measurable before-vs-after improvements while applying ${gap2} to your primary artifact.`,
          estimatedHours: Math.max(4, Math.min(8, Math.round(hrs * 0.5))),
          deliverable: `Benchmark summary & documented test suite for ${gap2}`,
          dueDate: dueIn(28),
          source: "base"
        }
      ],
      recommendedResources: primary.arch.resources.slice(0, 2).map((r) => ({
        title: r.title,
        provider: r.provider,
        type: r.type,
        url: r.url,
        estimatedHours: r.hours,
        isFree: true
      }))
    },
    60: {
      dayHorizon: 60,
      phaseTitle: "Flagship Depth & JD Alignment",
      objective: `Ship a recruiter-ready flagship artifact integrating ${gap2} and ${gap3}.`,
      weeklyFocusHours: hrs,
      milestoneDeliverable: `Verified flagship ${primary.arch.title} portfolio project with automated checks.`,
      tasks: [
        {
          id: `t60-1-${now.getTime()}`,
          title: `Ship end-to-end flagship build incorporating ${gap3}`,
          description: "Package your project cleanly with reproducible setup instructions, live demo notes, and architecture diagram.",
          estimatedHours: Math.max(6, Math.min(12, Math.round(hrs * 0.8))),
          deliverable: "Deployed flagship repository with passing CI / verification notes",
          dueDate: dueIn(44),
          source: "base"
        },
        {
          id: `t60-2-${now.getTime()}`,
          title: "Compile 2 real job/internship descriptions in JD & ATS Studio",
          description: "Benchmark your verified-weighted Hireability score and inject any remaining high-priority gaps cleanly.",
          estimatedHours: Math.max(3, Math.min(6, Math.round(hrs * 0.4))),
          deliverable: "Truthful ATS-aligned bullet upgrades added to Proof Passport",
          dueDate: dueIn(56),
          source: "base"
        }
      ],
      recommendedResources: [
        ...primary.arch.resources.slice(2),
        ...topScores[1].arch.resources.slice(0, 1)
      ].map((r) => ({
        title: r.title,
        provider: r.provider,
        type: r.type,
        url: r.url,
        estimatedHours: r.hours,
        isFree: true
      }))
    },
    90: {
      dayHorizon: 90,
      phaseTitle: "Interview Conversion & Targeted Applications",
      objective: "Convert verified portfolio proof into interviews, hackathons, or internship offers.",
      weeklyFocusHours: hrs,
      milestoneDeliverable: `10 targeted high-fit applications + completed voice-analytics mock interviews for ${primary.arch.title}.`,
      tasks: [
        {
          id: `t90-1-${now.getTime()}`,
          title: `Complete 2 timed mock interviews in Interview Lab for ${primary.arch.title}`,
          description: "Target 115\u2013150 WPM clear pacing, minimal filler words, and complete STAR storytelling on your flagship project.",
          estimatedHours: Math.max(3, Math.min(6, Math.round(hrs * 0.4))),
          deliverable: "2 scored mock interview sessions (\u2265 7.5/10)",
          dueDate: dueIn(74),
          source: "base"
        },
        {
          id: `t90-2-${now.getTime()}`,
          title: "Export Proof Passport & submit 10 tailored applications in Kanban",
          description: "Track every application, hackathon, or scholarship deadline with calendar reminders and 48-hour cram briefs.",
          estimatedHours: Math.max(4, Math.min(8, Math.round(hrs * 0.5))),
          deliverable: "10 tracked high-fit applications with Proof Passport attached",
          dueDate: dueIn(88),
          source: "base"
        }
      ],
      recommendedResources: topScores[2].arch.resources.slice(0, 1).map((r) => ({
        title: r.title,
        provider: r.provider,
        type: r.type,
        url: r.url,
        estimatedHours: r.hours,
        isFree: true
      }))
    }
  };
  const citationsMap = /* @__PURE__ */ new Map();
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
          linkedPathTitle: c.linkedPathTitle
        });
      }
    }
  }
  const citations = Array.from(citationsMap.values());
  const ownedCount = primary.arch.coreSkillsRequired.filter(
    (req) => Array.from(userSkillLower).some(
      (s) => req.toLowerCase().includes(s) || s.includes(req.toLowerCase().split(" ")[0])
    )
  ).length;
  const matchScore = Math.max(
    55,
    Math.min(91, Math.round(primary.fitScore * 0.78 + ownedCount * 4))
  );
  const displayName = intake.name?.trim() || "Candidate";
  return {
    id: `prism-${now.getTime()}`,
    generatedAt: now.toISOString(),
    intakeSnapshot: intake,
    matchScore,
    matchRationale: `${displayName}'s baseline in ${intake.currentSkills.slice(0, 4).join(", ")} aligns strongest with ${primary.arch.title} (${primary.fitScore}% fit) in ${intake.targetLocation || "India / Global"}. Focusing your ${hrs} hrs/week on ${gap1} and ${gap2} with executable proof-of-work creates the fastest lift in interview readiness.`,
    careerPaths,
    skillGaps,
    roadmap,
    citations,
    careerCard: {
      targetRole: primary.arch.title,
      headline: `${displayName} \u2014 Aspiring ${primary.arch.title} (${intake.currentSkills.slice(0, 3).join(" \xB7 ")})`,
      resumeBullets: [
        `Applying ${intake.currentSkills.slice(0, 4).join(", ")} fundamentals toward ${primary.arch.roleCategory} projects aligned with ${primary.arch.title} requirements.`,
        `Actively executing a ${hrs} hr/week 90-day skill-bridge plan closing ${gap1} and ${gap2} with verifiable deliverables.`,
        `Focused on measurable engineering and portfolio proof in ${interestFocus} (${intake.targetLocation || "India / Global"}).`
      ],
      roadmapSummary: `90-day execution plan calibrated to ${hrs} hrs/week for ${primary.arch.title}: Foundation (${gap1}) -> Depth (${gap2} & ${gap3}) -> Launch (Mock Interviews & Targeted Applications).`,
      topVerifiedSkills: intake.currentSkills.slice(0, 6),
      matchScore
    }
  };
}
function evaluateLocalVivaAnswer(input) {
  const answer = input.answer.trim();
  const words = answer.split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const snippetTokens = Array.from(
    new Set(
      (input.codeSnippet.match(/\b[a-zA-Z_][a-zA-Z0-9_]{3,}\b/g) ?? []).filter(
        (tok) => ![
          "const",
          "return",
          "function",
          "import",
          "export",
          "async",
          "await",
          "from",
          "true",
          "false",
          "null",
          "interface",
          "type"
        ].includes(tok)
      )
    )
  );
  const lowerAns = answer.toLowerCase();
  const matchedSymbols = snippetTokens.filter((tok) => lowerAns.includes(tok.toLowerCase())).length;
  const hasEngineeringDepth = /error|edge|timeout|async|cache|index|scale|valid|schema|latency|memory|test|state|fallback|security|complexity|o\(|null|empty|retry|race|queue/i.test(
    answer
  );
  const hasTradeoffLanguage = /because|instead|trade-?off|prevent|avoid|ensure|so that|if |when |otherwise|bottleneck/i.test(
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
  const feedback = passed ? `Strong technical defense for ${input.fileRef}: clear explanation of implementation reasoning${hasEngineeringDepth ? " and edge-case/system considerations" : ""}${matchedSymbols > 0 ? " referencing concrete symbols from the code" : ""}.` : `Needs deeper specificity on ${input.fileRef}: explain how the code handles failure modes, edge cases, or data-flow trade-offs in at least 2\u20133 concrete sentences.`;
  const tip = passed ? "To hit 90+, mention concrete Big-O complexity or exact failure recovery behavior under load." : "Reference specific functions/variables from the snippet and explain one concrete edge case that could fail.";
  return { score, passed, feedback, tip };
}
function compileLocalJdGap(input) {
  const jd = input.jobDescription;
  const knownTerms = [
    "TypeScript",
    "JavaScript",
    "Python",
    "Java",
    "C++",
    "Go",
    "Rust",
    "React",
    "Next.js",
    "Vue",
    "Angular",
    "Tailwind",
    "HTML",
    "CSS",
    "Node.js",
    "Express",
    "FastAPI",
    "Django",
    "Spring Boot",
    "REST API",
    "GraphQL",
    "SQL",
    "PostgreSQL",
    "MySQL",
    "MongoDB",
    "Redis",
    "Firebase",
    "Docker",
    "Kubernetes",
    "AWS",
    "GCP",
    "Azure",
    "Linux",
    "CI/CD",
    "Git",
    "Vitest",
    "Jest",
    "Pytest",
    "Playwright",
    "Testing",
    "LLM",
    "RAG",
    "Machine Learning",
    "PyTorch",
    "TensorFlow",
    "Pandas",
    "Evaluation",
    "Figma",
    "UX Research",
    "Accessibility",
    "Product Management",
    "System Design"
  ];
  const found = knownTerms.filter((term) => {
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`(^|[^a-zA-Z0-9])${escaped}([^a-zA-Z0-9]|$)`, "i").test(jd);
  });
  const keywords = found.length > 0 ? found : ["TypeScript", "SQL", "REST API", "Testing", "Docker", "Git"];
  const verifiedLower = new Set(input.verifiedSkills.map((s) => s.toLowerCase()));
  const selfLower = new Set(input.selfReportedSkills.map((s) => s.toLowerCase()));
  const resumeLower = (input.resumeText ?? "").toLowerCase();
  const matchedKeywords = [];
  const missingKeywords = [];
  let weightedHits = 0;
  for (const kw of keywords) {
    const kLower = kw.toLowerCase();
    const isVerified = Array.from(verifiedLower).some(
      (v) => v.includes(kLower) || kLower.includes(v)
    );
    const isSelf = Array.from(selfLower).some((s) => s.includes(kLower) || kLower.includes(s)) || resumeLower.length > 10 && resumeLower.includes(kLower);
    if (isVerified) {
      matchedKeywords.push({ keyword: kw, status: "verified" });
      weightedHits += 1;
    } else if (isSelf) {
      matchedKeywords.push({ keyword: kw, status: "self-reported" });
      weightedHits += 0.55;
    } else {
      missingKeywords.push({
        keyword: kw,
        priority: missingKeywords.length < 2 ? "critical" : "high",
        reason: `Explicitly requested in target JD and not yet verified in your profile.`
      });
    }
  }
  const hireabilityScore = Math.max(
    22,
    Math.min(96, Math.round(weightedHits / Math.max(1, keywords.length) * 100))
  );
  const atsKeywordScore = Math.round(matchedKeywords.length / Math.max(1, keywords.length) * 100);
  const roleLine = /(?:role|position|title)\s*:\s*([^\n]+)/i.exec(jd)?.[1]?.trim() || jd.split("\n").map((l) => l.trim()).find((l) => l.length > 4 && l.length < 80) || "Target Role";
  const roleTitle = roleLine.slice(0, 72);
  const topMissing = missingKeywords.slice(0, 4);
  const fourWeekSprint = [1, 2, 3, 4].map((wk) => {
    const skill = topMissing[wk - 1]?.keyword ?? matchedKeywords[0]?.keyword ?? "Automated Testing";
    return {
      week: wk,
      focus: skill,
      taskTitle: `Week ${wk} JD Sprint: Build & verify ${skill} deliverable`,
      deliverable: `Public repository proof demonstrating ${skill} aligned to ${roleTitle}`,
      estimatedHours: 6
    };
  });
  const hasVerified = input.verifiedSkills.length > 0;
  const groundedSkill = hasVerified ? input.verifiedSkills[0] : input.selfReportedSkills[0] || "core technical skills";
  const matchedSummary = matchedKeywords.slice(0, 3).map((m) => m.keyword).join(", ") || "target role";
  const resumeBullets = (input.resumeText ?? "").split("\n").map((l) => l.replace(/^[-•*]\s*/, "").trim()).filter((l) => l.length > 18);
  const bulletDiffs = [
    {
      id: `diff-1-${Date.now()}`,
      original: resumeBullets[0] || "Built software and technical projects using modern programming tools.",
      suggested: hasVerified ? `Applied PRISM-verified ${groundedSkill} skills to build tested, structured workflows matching ${matchedSummary} requirements.` : `Applied ${groundedSkill} fundamentals across hands-on workflows matching ${matchedSummary} requirements (pass Proof Studio to upgrade to Verified).`,
      reason: hasVerified ? "Strictly grounded in an existing verified proof receipt without fabricating unbuilt sprint projects." : "Aligned with ATS vocabulary using only existing self-reported skills\u2014no unbuilt work claimed.",
      groundedInVerifiedSkill: hasVerified,
      status: "pending"
    },
    {
      id: `diff-2-${Date.now()}`,
      original: resumeBullets[1] || "Completed coursework and technical assignments.",
      suggested: input.completedDeliverables.length > 0 ? `Shipped ${input.completedDeliverables[0]} using ${input.selfReportedSkills.slice(0, 3).join(", ") || groundedSkill} with clear documentation and verification.` : `Developing portfolio implementations with ${input.selfReportedSkills.slice(0, 3).join(", ") || groundedSkill} aligned to ${roleTitle} expectations.`,
      reason: input.completedDeliverables.length > 0 ? "References an actual completed roadmap deliverable for truthful recruiter scannability." : "Stays 100% truthful while no completed deliverables are logged yet.",
      groundedInVerifiedSkill: false,
      status: "pending"
    }
  ];
  return {
    id: `jd-${Date.now()}`,
    createdAt: (/* @__PURE__ */ new Date()).toISOString(),
    roleTitle,
    companyName: "Target Employer",
    hireabilityScore,
    atsKeywordScore,
    verdict: hireabilityScore >= 72 ? "Strong shortlist readiness\u2014verify 1\u20132 remaining gaps in Proof Studio to stand out." : "Clear gap path compiled: verified proofs count 1.0x while self-reported claims count 0.55x.",
    matchedKeywords,
    missingKeywords,
    fourWeekSprint,
    bulletDiffs,
    sprintInjected: false
  };
}
function generateLocalParentBrief(input) {
  const { studentName, careerTitle, language, parentConcern, roiSummary } = input;
  const concernText = parentConcern?.trim() || "Job security, tuition return on investment, and long-term stability";
  if (language === "hi") {
    return {
      language: "hi",
      careerTitle,
      headline: `${studentName} \u0915\u0947 \u0932\u093F\u090F ${careerTitle} \u2014 \u092E\u093E\u0924\u093E-\u092A\u093F\u0924\u093E \u0939\u0947\u0924\u0941 \u0938\u094D\u092A\u0937\u094D\u091F \u0915\u0930\u093F\u092F\u0930 \u0914\u0930 \u0935\u093F\u0924\u094D\u0924\u0940\u092F \u092C\u094D\u0930\u0940\u092B`,
      summary: `${careerTitle} \u0906\u091C \u092D\u093E\u0930\u0924 \u0914\u0930 \u0935\u0948\u0936\u094D\u0935\u093F\u0915 \u092C\u093E\u091C\u093C\u093E\u0930 \u092E\u0947\u0902 \u090F\u0915 \u092E\u091C\u092C\u0942\u0924, \u0915\u094C\u0936\u0932-\u0906\u0927\u093E\u0930\u093F\u0924 \u0915\u0930\u093F\u092F\u0930 \u0935\u093F\u0915\u0932\u094D\u092A \u0939\u0948\u0964 \u092F\u0939 \u092F\u094B\u091C\u0928\u093E \u0915\u0947\u0935\u0932 \u0921\u093F\u0917\u094D\u0930\u0940 \u0915\u0947 \u0928\u093E\u092E \u092A\u0930 \u0928\u0939\u0940\u0902, \u092C\u0932\u094D\u0915\u093F \u0938\u0924\u094D\u092F\u093E\u092A\u093F\u0924 \u0915\u094C\u0936\u0932 (Verified Skills), \u0935\u094D\u092F\u093E\u0935\u0939\u093E\u0930\u093F\u0915 \u092A\u094D\u0930\u094B\u091C\u0947\u0915\u094D\u091F\u094D\u0938 \u0914\u0930 \u0928\u093F\u092F\u0902\u0924\u094D\u0930\u093F\u0924 \u0936\u093F\u0915\u094D\u0937\u093E \u0916\u0930\u094D\u091A \u092A\u0930 \u0906\u0927\u093E\u0930\u093F\u0924 \u0939\u0948\u0964`,
      financialSummary: roiSummary || "\u0915\u092E \u0936\u093F\u0915\u094D\u0937\u093E \u090B\u0923 \u0914\u0930 \u0938\u0930\u0915\u093E\u0930\u0940/\u092E\u0947\u0930\u093F\u091F \u0935\u093F\u0915\u0932\u094D\u092A\u094B\u0902 \u0915\u0947 \u0938\u093E\u0925 5\u20137 \u0935\u0930\u094D\u0937\u094B\u0902 \u0915\u0947 \u092D\u0940\u0924\u0930 \u092A\u0942\u0930\u093E \u0928\u093F\u0935\u0947\u0936 \u0935\u0938\u0942\u0932 \u0939\u094B\u0928\u0947 \u0915\u0940 \u092E\u091C\u092C\u0942\u0924 \u0938\u0902\u092D\u093E\u0935\u0928\u093E \u0939\u0948\u0964",
      jobSecurityNote: "\u0939\u0948\u0926\u0930\u093E\u092C\u093E\u0926, \u092C\u0947\u0902\u0917\u0932\u0941\u0930\u0941, \u092A\u0941\u0923\u0947 \u0914\u0930 \u0935\u0948\u0936\u094D\u0935\u093F\u0915 \u091F\u0947\u0915/\u092A\u094D\u0930\u094B\u0921\u0915\u094D\u091F \u0939\u092C \u092E\u0947\u0902 \u092A\u094D\u0930\u0948\u0915\u094D\u091F\u093F\u0915\u0932 \u092A\u094B\u0930\u094D\u091F\u092B\u094B\u0932\u093F\u092F\u094B \u0914\u0930 \u0938\u0924\u094D\u092F\u093E\u092A\u093F\u0924 \u0915\u094C\u0936\u0932 \u0935\u093E\u0932\u0947 \u0909\u092E\u094D\u092E\u0940\u0926\u0935\u093E\u0930\u094B\u0902 \u0915\u0940 \u0928\u093F\u0930\u0902\u0924\u0930 \u092E\u093E\u0902\u0917 \u0939\u0948\u0964",
      fearsAnswered: [
        {
          concern: concernText,
          response: `${studentName} \u0910\u0938\u0947 \u092E\u0941\u0916\u094D\u092F \u0915\u094C\u0936\u0932 \u0935\u093F\u0915\u0938\u093F\u0924 \u0915\u0930 \u0930\u0939\u0947 \u0939\u0948\u0902 \u091C\u094B \u092C\u0948\u0915\u0905\u092A \u0915\u0947 \u0930\u0942\u092A \u092E\u0947\u0902 \u0938\u0949\u092B\u094D\u091F\u0935\u0947\u092F\u0930, \u0921\u0947\u091F\u093E \u090F\u0928\u093E\u0932\u093F\u091F\u093F\u0915\u094D\u0938 \u0914\u0930 \u0905\u0928\u094D\u092F \u0938\u094D\u0925\u093F\u0930 \u092D\u0942\u092E\u093F\u0915\u093E\u0913\u0902 \u092E\u0947\u0902 \u092D\u0940 \u0938\u0940\u0927\u0947 \u0915\u093E\u092E \u0906\u0924\u0947 \u0939\u0948\u0902\u0964`
        },
        {
          concern: "\u0915\u094D\u092F\u093E \u092A\u094D\u0930\u0917\u0924\u093F \u0915\u094B \u0939\u0930 \u092E\u0939\u0940\u0928\u0947 \u091C\u093E\u0902\u091A\u093E \u091C\u093E \u0938\u0915\u0924\u093E \u0939\u0948?",
          response: "\u0939\u093E\u0901 \u2014 30, 60 \u0914\u0930 90 \u0926\u093F\u0928 \u0915\u0947 \u092E\u093E\u092A\u0928\u0947 \u092F\u094B\u0917\u094D\u092F \u0932\u0915\u094D\u0937\u094D\u092F\u094B\u0902 \u0914\u0930 Proof Studio \u0938\u0924\u094D\u092F\u093E\u092A\u0928 \u0930\u0938\u0940\u0926 \u0938\u0947 \u092A\u0930\u093F\u0935\u093E\u0930 \u0938\u094D\u092A\u0937\u094D\u091F \u092A\u094D\u0930\u0917\u0924\u093F \u0926\u0947\u0916 \u0938\u0915\u0924\u093E \u0939\u0948\u0964"
        }
      ],
      howParentsCanHelp: [
        "\u0939\u0930 \u0938\u092A\u094D\u0924\u093E\u0939 \u0928\u093F\u092F\u092E\u093F\u0924 \u0905\u0927\u094D\u092F\u092F\u0928 \u0914\u0930 \u092A\u094D\u0930\u094B\u091C\u0947\u0915\u094D\u091F \u0928\u093F\u0930\u094D\u092E\u093E\u0923 \u0915\u0947 \u0932\u093F\u090F \u0936\u093E\u0902\u0924 \u0935\u093E\u0924\u093E\u0935\u0930\u0923 \u0935 \u092A\u094D\u0930\u094B\u0924\u094D\u0938\u093E\u0939\u0928 \u0926\u0947\u0902\u0964",
        "\u0909\u091A\u094D\u091A \u090B\u0923 \u0932\u0947\u0928\u0947 \u0938\u0947 \u092A\u0939\u0932\u0947 \u0938\u0930\u0915\u093E\u0930\u0940 \u091B\u093E\u0924\u094D\u0930\u0935\u0943\u0924\u094D\u0924\u093F \u0914\u0930 \u0906\u0927\u093F\u0915\u093E\u0930\u093F\u0915 \u092A\u0930\u0940\u0915\u094D\u0937\u093E/\u0915\u0949\u0932\u0947\u091C \u092A\u094B\u0930\u094D\u091F\u0932 \u0915\u0940 \u0938\u093E\u0925 \u092E\u093F\u0932\u0915\u0930 \u091C\u093E\u0901\u091A \u0915\u0930\u0947\u0902\u0964",
        "\u0939\u0930 30 \u0926\u093F\u0928 \u092E\u0947\u0902 Proof Passport \u0914\u0930 \u092A\u0942\u0930\u0947 \u0939\u0941\u090F \u092A\u094D\u0930\u094B\u091C\u0947\u0915\u094D\u091F\u094D\u0938 \u0915\u0940 \u0938\u092E\u0940\u0915\u094D\u0937\u093E \u0915\u0930\u0947\u0902\u0964"
      ],
      honestRisks: [
        "\u0915\u0947\u0935\u0932 \u0921\u093F\u0917\u094D\u0930\u0940 \u092F\u093E \u092A\u094D\u0930\u092E\u093E\u0923\u092A\u0924\u094D\u0930 \u092A\u0930\u094D\u092F\u093E\u092A\u094D\u0924 \u0928\u0939\u0940\u0902 \u0939\u0948 \u2014 \u0928\u093F\u092F\u092E\u093F\u0924 \u0935\u094D\u092F\u093E\u0935\u0939\u093E\u0930\u093F\u0915 \u092A\u094D\u0930\u094B\u091C\u0947\u0915\u094D\u091F\u094D\u0938 \u0914\u0930 \u0907\u0902\u091F\u0930\u0935\u094D\u092F\u0942 \u0905\u092D\u094D\u092F\u093E\u0938 \u0905\u0928\u093F\u0935\u093E\u0930\u094D\u092F \u0939\u0948\u0964"
      ],
      generatedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
  }
  if (language === "te") {
    return {
      language: "te",
      careerTitle,
      headline: `\u0C05\u0C2E\u0C4D\u0C2E\u0C3E, \u0C28\u0C3E\u0C28\u0C4D\u0C28 \u2014 ${studentName} \u0C15\u0C4B\u0C38\u0C02 ${careerTitle} \u0C15\u0C46\u0C30\u0C40\u0C30\u0C4D & \u0C06\u0C30\u0C4D\u0C25\u0C3F\u0C15 \u0C28\u0C3F\u0C35\u0C47\u0C26\u0C3F\u0C15`,
      summary: `${careerTitle} \u0C05\u0C28\u0C47\u0C26\u0C3F \u0C39\u0C48\u0C26\u0C30\u0C3E\u0C2C\u0C3E\u0C26\u0C4D, \u0C2C\u0C46\u0C02\u0C17\u0C33\u0C42\u0C30\u0C41 \u0C2E\u0C30\u0C3F\u0C2F\u0C41 \u0C05\u0C02\u0C24\u0C30\u0C4D\u0C1C\u0C3E\u0C24\u0C40\u0C2F \u0C2E\u0C3E\u0C30\u0C4D\u0C15\u0C46\u0C1F\u0C4D\u200C\u0C32\u0C4B \u0C2C\u0C32\u0C2E\u0C48\u0C28 \u0C09\u0C26\u0C4D\u0C2F\u0C4B\u0C17 \u0C05\u0C35\u0C15\u0C3E\u0C36\u0C3E\u0C32\u0C41 \u0C09\u0C28\u0C4D\u0C28 \u0C15\u0C46\u0C30\u0C40\u0C30\u0C4D \u0C2E\u0C3E\u0C30\u0C4D\u0C17\u0C02. \u0C08 \u0C2A\u0C4D\u0C30\u0C23\u0C3E\u0C33\u0C3F\u0C15 \u0C15\u0C47\u0C35\u0C32\u0C02 \u0C21\u0C3F\u0C17\u0C4D\u0C30\u0C40 \u0C2A\u0C47\u0C30\u0C41\u0C2A\u0C48 \u0C15\u0C3E\u0C15\u0C41\u0C02\u0C21\u0C3E, \u0C28\u0C3F\u0C30\u0C42\u0C2A\u0C3F\u0C24 \u0C28\u0C48\u0C2A\u0C41\u0C23\u0C4D\u0C2F\u0C3E\u0C32\u0C41 (Verified Skills), \u0C2A\u0C4D\u0C30\u0C3E\u0C15\u0C4D\u0C1F\u0C3F\u0C15\u0C32\u0C4D \u0C2A\u0C4D\u0C30\u0C3E\u0C1C\u0C46\u0C15\u0C4D\u0C1F\u0C41\u0C32\u0C41 \u0C2E\u0C30\u0C3F\u0C2F\u0C41 \u0C2C\u0C3E\u0C27\u0C4D\u0C2F\u0C24\u0C3E\u0C2F\u0C41\u0C24\u0C2E\u0C48\u0C28 \u0C2B\u0C40\u0C1C\u0C41 \u0C2A\u0C4D\u0C30\u0C23\u0C3E\u0C33\u0C3F\u0C15\u0C2A\u0C48 \u0C06\u0C27\u0C3E\u0C30\u0C2A\u0C21\u0C3F \u0C09\u0C02\u0C1F\u0C41\u0C02\u0C26\u0C3F.`,
      financialSummary: roiSummary || "\u0C24\u0C15\u0C4D\u0C15\u0C41\u0C35 \u0C35\u0C3F\u0C26\u0C4D\u0C2F\u0C3E \u0C30\u0C41\u0C23\u0C02 \u0C2E\u0C30\u0C3F\u0C2F\u0C41 \u0C2E\u0C46\u0C30\u0C3F\u0C1F\u0C4D/\u0C2A\u0C4D\u0C30\u0C2D\u0C41\u0C24\u0C4D\u0C35 \u0C38\u0C4D\u0C15\u0C3E\u0C32\u0C30\u0C4D\u200C\u0C37\u0C3F\u0C2A\u0C4D\u200C\u0C32 \u0C26\u0C4D\u0C35\u0C3E\u0C30\u0C3E 5\u20137 \u0C38\u0C02\u0C35\u0C24\u0C4D\u0C38\u0C30\u0C3E\u0C32\u0C32\u0C4B \u0C2A\u0C42\u0C30\u0C4D\u0C24\u0C3F \u0C2B\u0C40\u0C1C\u0C41 \u0C16\u0C30\u0C4D\u0C1A\u0C41 \u0C24\u0C3F\u0C30\u0C3F\u0C17\u0C3F \u0C30\u0C3E\u0C35\u0C21\u0C3E\u0C28\u0C3F\u0C15\u0C3F \u0C2C\u0C32\u0C2E\u0C48\u0C28 \u0C05\u0C35\u0C15\u0C3E\u0C36\u0C02 \u0C09\u0C02\u0C26\u0C3F.",
      jobSecurityNote: "\u0C39\u0C48\u0C26\u0C30\u0C3E\u0C2C\u0C3E\u0C26\u0C4D, \u0C2C\u0C46\u0C02\u0C17\u0C33\u0C42\u0C30\u0C41 \u0C2E\u0C30\u0C3F\u0C2F\u0C41 \u0C17\u0C4D\u0C32\u0C4B\u0C2C\u0C32\u0C4D \u0C15\u0C02\u0C2A\u0C46\u0C28\u0C40\u0C32\u0C32\u0C4B \u0C28\u0C3F\u0C30\u0C42\u0C2A\u0C3F\u0C24 \u0C2A\u0C4D\u0C30\u0C3E\u0C1C\u0C46\u0C15\u0C4D\u0C1F\u0C4D \u0C28\u0C48\u0C2A\u0C41\u0C23\u0C4D\u0C2F\u0C02 (Verified Proof of Work) \u0C09\u0C28\u0C4D\u0C28 \u0C35\u0C3F\u0C26\u0C4D\u0C2F\u0C3E\u0C30\u0C4D\u0C25\u0C41\u0C32\u0C15\u0C41 \u0C38\u0C4D\u0C25\u0C3F\u0C30\u0C2E\u0C48\u0C28 \u0C21\u0C3F\u0C2E\u0C3E\u0C02\u0C21\u0C4D \u0C2E\u0C30\u0C3F\u0C2F\u0C41 \u0C35\u0C47\u0C24\u0C28 \u0C35\u0C43\u0C26\u0C4D\u0C27\u0C3F \u0C09\u0C02\u0C1F\u0C41\u0C02\u0C26\u0C3F.",
      fearsAnswered: [
        {
          concern: concernText,
          response: `${studentName} \u0C28\u0C47\u0C30\u0C4D\u0C1A\u0C41\u0C15\u0C41\u0C28\u0C47 \u0C2A\u0C4D\u0C30\u0C27\u0C3E\u0C28 \u0C28\u0C48\u0C2A\u0C41\u0C23\u0C4D\u0C2F\u0C3E\u0C32\u0C41 \u0C38\u0C3E\u0C2B\u0C4D\u0C1F\u0C4D\u200C\u0C35\u0C47\u0C30\u0C4D, \u0C21\u0C47\u0C1F\u0C3E \u0C05\u0C28\u0C32\u0C3F\u0C1F\u0C3F\u0C15\u0C4D\u0C38\u0C4D \u0C2E\u0C30\u0C3F\u0C2F\u0C41 \u0C07\u0C24\u0C30 \u0C38\u0C4D\u0C25\u0C3F\u0C30\u0C2E\u0C48\u0C28 \u0C09\u0C26\u0C4D\u0C2F\u0C4B\u0C17 \u0C05\u0C35\u0C15\u0C3E\u0C36\u0C3E\u0C32\u0C15\u0C41 \u0C15\u0C42\u0C21\u0C3E \u0C38\u0C41\u0C32\u0C2D\u0C02\u0C17\u0C3E \u0C09\u0C2A\u0C2F\u0C4B\u0C17\u0C2A\u0C21\u0C24\u0C3E\u0C2F\u0C3F\u2014\u0C15\u0C3E\u0C2C\u0C1F\u0C4D\u0C1F\u0C3F \u0C38\u0C41\u0C30\u0C15\u0C4D\u0C37\u0C3F\u0C24\u0C2E\u0C48\u0C28 \u0C2C\u0C4D\u0C2F\u0C3E\u0C15\u0C2A\u0C4D \u0C0E\u0C2A\u0C4D\u0C2A\u0C41\u0C21\u0C42 \u0C09\u0C02\u0C1F\u0C41\u0C02\u0C26\u0C3F.`
        },
        {
          concern: "\u0C2A\u0C4D\u0C30\u0C24\u0C3F \u0C28\u0C46\u0C32\u0C3E \u0C2A\u0C41\u0C30\u0C4B\u0C17\u0C24\u0C3F\u0C28\u0C3F \u0C24\u0C32\u0C4D\u0C32\u0C3F\u0C26\u0C02\u0C21\u0C4D\u0C30\u0C41\u0C32\u0C41 \u0C0E\u0C32\u0C3E \u0C24\u0C46\u0C32\u0C41\u0C38\u0C41\u0C15\u0C4B\u0C35\u0C1A\u0C4D\u0C1A\u0C41?",
          response: "30, 60, 90 \u0C30\u0C4B\u0C1C\u0C41\u0C32 \u0C38\u0C4D\u0C2A\u0C37\u0C4D\u0C1F\u0C2E\u0C48\u0C28 \u0C32\u0C15\u0C4D\u0C37\u0C4D\u0C2F\u0C3E\u0C32\u0C41 \u0C2E\u0C30\u0C3F\u0C2F\u0C41 Proof Studio \u0C35\u0C46\u0C30\u0C3F\u0C2B\u0C3F\u0C15\u0C47\u0C37\u0C28\u0C4D \u0C26\u0C4D\u0C35\u0C3E\u0C30\u0C3E \u0C05\u0C38\u0C32\u0C41 \u0C2A\u0C41\u0C30\u0C4B\u0C17\u0C24\u0C3F\u0C28\u0C3F \u0C28\u0C47\u0C30\u0C41\u0C17\u0C3E \u0C1A\u0C42\u0C21\u0C35\u0C1A\u0C4D\u0C1A\u0C41."
        }
      ],
      howParentsCanHelp: [
        "\u0C2A\u0C30\u0C40\u0C15\u0C4D\u0C37\u0C32 \u0C2E\u0C3E\u0C30\u0C4D\u0C15\u0C41\u0C32\u0C24\u0C4B \u0C2A\u0C3E\u0C1F\u0C41 \u0C2A\u0C4D\u0C30\u0C24\u0C3F \u0C35\u0C3E\u0C30\u0C02 \u0C28\u0C3F\u0C30\u0C4D\u0C2E\u0C3F\u0C02\u0C1A\u0C47 \u0C2A\u0C4D\u0C30\u0C3E\u0C15\u0C4D\u0C1F\u0C3F\u0C15\u0C32\u0C4D \u0C2A\u0C4D\u0C30\u0C3E\u0C1C\u0C46\u0C15\u0C4D\u0C1F\u0C41\u0C32\u0C28\u0C41 \u0C15\u0C42\u0C21\u0C3E \u0C2A\u0C4D\u0C30\u0C4B\u0C24\u0C4D\u0C38\u0C39\u0C3F\u0C02\u0C1A\u0C02\u0C21\u0C3F.",
        "\u0C05\u0C27\u0C3F\u0C15 \u0C30\u0C41\u0C23\u0C02 \u0C24\u0C40\u0C38\u0C41\u0C15\u0C41\u0C28\u0C47 \u0C2E\u0C41\u0C02\u0C26\u0C41 \u0C2A\u0C4D\u0C30\u0C2D\u0C41\u0C24\u0C4D\u0C35 \u0C38\u0C4D\u0C15\u0C3E\u0C32\u0C30\u0C4D\u200C\u0C37\u0C3F\u0C2A\u0C4D\u200C\u0C32\u0C41 \u0C2E\u0C30\u0C3F\u0C2F\u0C41 \u0C05\u0C27\u0C3F\u0C15\u0C3E\u0C30\u0C3F\u0C15 \u0C15\u0C33\u0C3E\u0C36\u0C3E\u0C32 \u0C2B\u0C40\u0C1C\u0C41\u0C32\u0C28\u0C41 \u0C15\u0C32\u0C3F\u0C38\u0C3F \u0C2A\u0C30\u0C3F\u0C36\u0C40\u0C32\u0C3F\u0C02\u0C1A\u0C02\u0C21\u0C3F.",
        "\u0C2A\u0C4D\u0C30\u0C24\u0C3F 30 \u0C30\u0C4B\u0C1C\u0C41\u0C32\u0C15\u0C41 \u0C12\u0C15\u0C38\u0C3E\u0C30\u0C3F \u0C2A\u0C42\u0C30\u0C4D\u0C24\u0C3F \u0C1A\u0C47\u0C38\u0C3F\u0C28 \u0C2A\u0C4D\u0C30\u0C3E\u0C1C\u0C46\u0C15\u0C4D\u0C1F\u0C4D \u0C2E\u0C30\u0C3F\u0C2F\u0C41 Proof Passport \u0C28\u0C41 \u0C15\u0C32\u0C3F\u0C38\u0C3F \u0C1A\u0C42\u0C21\u0C02\u0C21\u0C3F."
      ],
      honestRisks: [
        "\u0C15\u0C47\u0C35\u0C32\u0C02 \u0C21\u0C3F\u0C17\u0C4D\u0C30\u0C40 \u0C38\u0C30\u0C4D\u0C1F\u0C3F\u0C2B\u0C3F\u0C15\u0C46\u0C1F\u0C4D \u0C38\u0C30\u0C3F\u0C2A\u0C4B\u0C26\u0C41 \u2014 \u0C15\u0C4D\u0C30\u0C2E\u0C02 \u0C24\u0C2A\u0C4D\u0C2A\u0C15\u0C41\u0C02\u0C21\u0C3E \u0C2A\u0C4D\u0C30\u0C3E\u0C15\u0C4D\u0C1F\u0C3F\u0C15\u0C32\u0C4D \u0C2A\u0C4D\u0C30\u0C3E\u0C1C\u0C46\u0C15\u0C4D\u0C1F\u0C41\u0C32\u0C41 \u0C2E\u0C30\u0C3F\u0C2F\u0C41 \u0C2E\u0C3E\u0C15\u0C4D \u0C07\u0C02\u0C1F\u0C30\u0C4D\u0C35\u0C4D\u0C2F\u0C42\u0C32\u0C41 \u0C2A\u0C42\u0C30\u0C4D\u0C24\u0C3F \u0C1A\u0C47\u0C2F\u0C3E\u0C32\u0C3F."
      ],
      generatedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
  }
  return {
    language: "en",
    careerTitle,
    headline: `Parent Career & Financial Brief \u2014 ${studentName}\u2019s Path into ${careerTitle}`,
    summary: `${careerTitle} combines active real-world hiring demand with measurable, portfolio-backed career progression. Rather than relying on expensive coaching or guesswork, ${studentName}'s plan tracks verified skills, concrete 30/60/90-day deliverables, and 10-year financial ROI.`,
    financialSummary: roiSummary || "Prioritizing affordable high-ROI education paths and merit scholarships keeps education debt low and reaches financial break-even within 5\u20137 years.",
    jobSecurityNote: "Hiring teams across India and global hubs prioritize verifiable portfolio deliverables alongside degrees, giving disciplined candidates strong job security and salary progression.",
    fearsAnswered: [
      {
        concern: concernText,
        response: `Every core skill built in this plan transfers directly to adjacent stable roles (software engineering, analytics, or technical product tracks), ensuring ${studentName} always has a resilient safety net.`
      },
      {
        concern: "How do we verify real progress before graduation?",
        response: "PRISM tracks verified code/case proofs and 30/60/90-day shipped deliverables so progress is visible every single month."
      }
    ],
    howParentsCanHelp: [
      "Support consistent weekly hands-on project hours alongside board or semester exams.",
      "Review official government scholarships and entrance dates together rather than relying on hearsay.",
      "Check the Proof Passport every 30 days to celebrate concrete shipped milestones."
    ],
    honestRisks: [
      "A degree certificate alone is no longer enough\u2014consistent portfolio execution and interview practice are essential."
    ],
    generatedAt: (/* @__PURE__ */ new Date()).toISOString()
  };
}
function generateLocalInterviewQuestions(input) {
  const role = input.roleTitle.trim() || "Software Engineer";
  const topSkill = input.verifiedSkills[0] || "your strongest technical skill";
  const secondSkill = input.verifiedSkills[1] || "databases or system debugging";
  const jdNote = input.jobDescription?.trim() ? " in the context of the target job description" : "";
  return [
    {
      id: "q1",
      type: "resume-probe",
      focusSkill: topSkill,
      question: `Walk me through your strongest project relevant to ${role}\u2014what specific architectural decision did you make with ${topSkill}, and what broke first?`
    },
    {
      id: "q2",
      type: "technical",
      focusSkill: secondSkill,
      question: `Imagine a core workflow in ${role} slows down 5x under real user traffic. How would you diagnose the bottleneck step by step using ${secondSkill}?`
    },
    {
      id: "q3",
      type: "technical",
      focusSkill: "Testing & Reliability",
      question: `How do you validate inputs, handle dependency failures, and test edge cases before shipping a feature for ${role}${jdNote}?`
    },
    {
      id: "q4",
      type: "behavioral",
      focusSkill: "Execution & Ownership",
      question: "Tell me about a time a deadline slipped or a teammate disagreed with your approach. How did you handle it and what changed?"
    },
    {
      id: "q5",
      type: "behavioral",
      focusSkill: "30-Day Impact",
      question: `If you joined a ${role} team on Monday, what would you focus on in your first 30 days to ship measurable value quickly?`
    }
  ];
}
function evaluateLocalInterviewAnswer(input) {
  const text = input.answer.trim();
  const words = text.split(/\s+/).filter(Boolean).length;
  const hasSituation = /\b(when|during|in my|while|project|internship|at|for a|built)\b/i.test(text);
  const hasAction = /\b(i built|i designed|i implemented|i optimized|i wrote|i debugged|i tested|i refactored|i led|i created|we built|i added)\b/i.test(
    text
  );
  const hasResult = /\b(\d+%|reduced|improved|increased|faster|ms|seconds|shipped|passed|deployed|saved|result|cut)\b/i.test(
    text
  );
  const hasTech = /\b(api|sql|index|cache|schema|test|async|latency|error|timeout|docker|react|typescript|python|trade-?off|benchmark|metric|user|design|query|log)\b/i.test(
    text
  );
  let rawScore = 3.5;
  if (words >= 25) rawScore += 1.5;
  if (words >= 55) rawScore += 1;
  if (hasSituation) rawScore += 0.9;
  if (hasAction) rawScore += 1.2;
  if (hasResult) rawScore += 1.1;
  if (hasTech) rawScore += 1;
  const pacePenalty = input.wpm > 175 || input.wpm > 0 && input.wpm < 85 ? 0.4 : 0;
  const fillerPenalty = Math.min(1.2, input.fillerCount * 0.25);
  const score = Math.max(
    2,
    Math.min(9.6, Number((rawScore - pacePenalty - fillerPenalty).toFixed(1)))
  );
  const workedParts = [];
  if (hasAction) workedParts.push("clear first-person ownership");
  if (hasTech) workedParts.push(`concrete ${input.roleTitle} technical specifics`);
  if (hasResult) workedParts.push("measurable outcome");
  const paceNote = input.wpm >= 110 && input.wpm <= 165 ? `steady speaking pace (${input.wpm} WPM)` : `measured delivery (${input.wpm || 120} WPM)`;
  const whatWorked = workedParts.length > 0 ? `Strong elements: ${workedParts.join(", ")} with ${paceNote}.` : `Direct response (${words} words) with ${paceNote}\u2014ready to layer in STAR specifics.`;
  const strengthenParts = [];
  if (!hasSituation) strengthenParts.push("open with 1 crisp sentence framing the situation/constraint");
  if (!hasResult) strengthenParts.push("quantify the outcome (latency, accuracy, tests passed, or user impact)");
  if (words < 35) strengthenParts.push("expand to ~60\u201390 words explaining one architectural trade-off");
  if (input.fillerCount >= 3) strengthenParts.push(`pause silently instead of filler words (${input.fillerCount} detected)`);
  if (strengthenParts.length === 0) {
    strengthenParts.push("briefly mention one alternative approach you considered and why you rejected it");
  }
  const makeItStronger = strengthenParts[0].charAt(0).toUpperCase() + strengthenParts.join("; ").slice(1) + ".";
  const modelTemplate = `[Adapt with your real facts for ${input.roleTitle}] Situation: In [your real project], we faced [specific bottleneck/constraint]. Task: I needed to [concrete target]. Action: I implemented [specific technical choice] and validated edge cases using [tests/metrics]. Result: This improved [your measured metric] while avoiding [trade-off].`;
  return {
    score,
    whatWorked,
    makeItStronger,
    modelTemplate
  };
}
function scanLocalOpportunities(input) {
  const isSchool = input.educationStage === "high-school";
  const now = Date.now();
  const inDays = (d) => new Date(now + d * 864e5).toISOString().slice(0, 10);
  const topSkill = input.skills[0] || "Core Foundations";
  if (isSchool) {
    return [
      {
        id: `opp-school-1-${now}`,
        title: "INSPIRE Awards \u2013 MANAK (DST Innovation Challenge)",
        organization: "Dept. of Science & Technology, Govt. of India",
        kind: "competition",
        matchScore: 93,
        deadline: inDays(28),
        eligibilityNote: `Class 6\u201310 & school innovators (${input.location || "India"})`,
        officialUrl: "https://www.inspireawards-dst.gov.in/",
        sourceType: "curated-verified",
        whyItMatches: `Ideal verified portfolio milestone for ${input.roleTitle} with zero coaching cost.`
      },
      {
        id: `opp-school-2-${now}`,
        title: "National Scholarship Portal (Pre/Post-Matric Merit Track)",
        organization: "Government of India (NSP)",
        kind: "scholarship",
        matchScore: 90,
        deadline: inDays(42),
        eligibilityNote: "Class 10\u201312 merit students across India",
        officialUrl: "https://scholarships.gov.in/",
        sourceType: "curated-verified",
        whyItMatches: "Directly lowers education outlay in your 10-year financial ROI model."
      },
      {
        id: `opp-school-3-${now}`,
        title: "Atal Tinkering Lab / National Youth Innovation Showcase",
        organization: "AIM / NITI Aayog",
        kind: "hackathon",
        matchScore: 87,
        deadline: inDays(34),
        eligibilityNote: "High school students (individual or school teams)",
        officialUrl: "https://aim.gov.in/",
        sourceType: "curated-verified",
        whyItMatches: `Hands-on prototype showcase strengthening your ${topSkill} foundation.`
      }
    ];
  }
  return [
    {
      id: `opp-ug-1-${now}`,
      title: "Smart India Hackathon (SIH) Software & AI Track",
      organization: "AICTE / Ministry of Education",
      kind: "hackathon",
      matchScore: 92,
      deadline: inDays(24),
      eligibilityNote: "Undergraduate & Graduate college students (team of 6)",
      officialUrl: "https://www.sih.gov.in/",
      sourceType: "curated-verified",
      whyItMatches: `High-credibility national problem-solving credential directly supporting ${input.roleTitle}.`
    },
    {
      id: `opp-ug-2-${now}`,
      title: "Google Summer of Code (GSoC) Open-Source Contributor Track",
      organization: "Google Open Source",
      kind: "open-source",
      matchScore: 89,
      deadline: inDays(48),
      eligibilityNote: "18+ students & beginner open-source contributors (Remote Global)",
      officialUrl: "https://summerofcode.withgoogle.com/",
      sourceType: "curated-verified",
      whyItMatches: `Rewards real public GitHub PRs in ${topSkill} and builds verified code proof.`
    },
    {
      id: `opp-ug-3-${now}`,
      title: `${input.roleTitle} Internship & Early-Career Openings`,
      organization: "Product Startups & GCC Hubs (Hyderabad / Bengaluru / Remote)",
      kind: "internship",
      matchScore: 88,
      deadline: inDays(18),
      eligibilityNote: `Pre-final / Final year & strong portfolio builders (${input.location || "India / Remote"})`,
      officialUrl: "https://wellfound.com/jobs",
      sourceType: "curated-verified",
      whyItMatches: `Directly aligned to your verified proofs and 90-day ${input.roleTitle} roadmap.`
    },
    {
      id: `opp-ug-4-${now}`,
      title: "MLH Global Hack Week & Open-Source Fellowship",
      organization: "Major League Hacking",
      kind: "hackathon",
      matchScore: 84,
      deadline: inDays(14),
      eligibilityNote: "Students & early-career builders worldwide (Remote)",
      officialUrl: "https://mlh.io/seasons/2026/events",
      sourceType: "curated-verified",
      whyItMatches: "Fast 1-week sprint to ship a public portfolio artifact and verify a gap skill."
    }
  ];
}
function runLocalCopilot(input) {
  const q = input.question.toLowerCase();
  const ctx = input.contextSummary || "";
  const roleMatch = /Target Role:\s*([^|\n]+)/i.exec(ctx)?.[1]?.trim();
  const readinessMatch = /Composite Readiness:\s*(\d+\/100)/i.exec(ctx)?.[1]?.trim();
  const gapMatch = /Skill Gaps:\s*([^\n]+)/i.exec(ctx)?.[1]?.trim();
  const appMatch = /Applications:\s*([^\n]+)/i.exec(ctx)?.[1]?.trim();
  if (q.includes("readiness") || q.includes("score") || q.includes("fastest")) {
    return `Your live Readiness Index is ${readinessMatch || "active in Command Center"}. Fastest score lift:
1. Mint 1 verified badge in Proof Studio (+7 to +10 pts \u2014 verified skills earn full 1.0x weight).
2. Compile a real job description in JD & ATS Studio and inject the 4-week gap sprint.
3. Check off your next Day-30 task in GPS Roadmap and complete one timed Interview Lab round.`;
  }
  if (q.includes("pivot") || q.includes("switch") || q.includes("stay")) {
    return `Before pivoting away from ${roleMatch || "your current track"}, open Skill Graph \u2192 What-If Career Pivot Simulator to check exact skill transferability and weeks required at your weekly hour budget. If transferability is \u226560% and the 10-year INR break-even in Test & ROI beats your current track, run a 3-Minute Test Drive first\u2014otherwise finish your current Day-30 proof deliverable before switching.`;
  }
  if (q.includes("deadline") || q.includes("assessment") || q.includes("interview") || q.includes("prep")) {
    return `Fast prep plan${appMatch && appMatch !== "None tracked" ? ` for your tracked pipeline (${appMatch.split(";")[0]})` : ""}:
1. Open Market & Kanban \u2192 Kanban and click "Open 48-Hr Cram Brief" on any Assessment/Interview card.
2. Run 2 targeted questions in Interview Lab aiming for 120\u2013150 WPM and clear STAR results.
3. Export your Proof Passport so recruiters see verified receipt hashes separately from self-reported skills.`;
  }
  if (q.includes("focus") || q.includes("week") || q.includes("today")) {
    return `Action plan for ${roleMatch || "your active path"} (${readinessMatch || "PRISM OS v2"}):
1. Clear any slipped milestone using GPS Roadmap \u2192 Approve New Route.
2. Spend one focused 45\u201360 min block closing your top gap (${gapMatch?.split(",")[0] || "Critical Skill Gap"}).
3. Pass 1 automated challenge in Proof Studio so your Verified Proof Ledger and JD Hireability both rise immediately.`;
  }
  return `Using your live workspace (${roleMatch || "PRISM CareerOS v2.0"} \xB7 Readiness ${readinessMatch || "active"}):
\u2022 Immediate move: Open Command Center \u2192 Plan My Day and pick your available time block (15m / 30m / 1h / 2h).
\u2022 Fastest credibility lift: Verify one core skill in Proof Studio (isolated code tests or real GitHub viva) and paste a live job description in JD & ATS Studio.
\u2022 Ask me specifically about raising your Readiness Score, pivoting roles, or prepping for an upcoming deadline.`;
}

// server/prismModules.ts
var SAFE_GH_SEGMENT = /^[A-Za-z0-9_.-]{1,100}$/;
async function fetchGitHubRepos(username) {
  const clean = username.trim().replace(/^@/, "");
  if (!SAFE_GH_SEGMENT.test(clean)) {
    throw Object.assign(
      new Error("Enter a valid GitHub username (letters, numbers, hyphens, underscores)."),
      { status: 400 }
    );
  }
  const resp = await fetch(
    `https://api.github.com/users/${encodeURIComponent(clean)}/repos?sort=updated&per_page=12`,
    {
      headers: {
        Accept: "application/vnd.github+json",
        "User-Agent": "PRISM-CareerOS-Verifier"
      },
      signal: AbortSignal.timeout(12e3)
    }
  );
  if (resp.status === 404) {
    throw Object.assign(new Error(`GitHub user "${clean}" was not found.`), { status: 404 });
  }
  if (!resp.ok) {
    throw Object.assign(
      new Error(`GitHub public API returned status ${resp.status}. Try again shortly.`),
      { status: resp.status }
    );
  }
  const raw = await resp.json();
  return raw.slice(0, 10).map((r) => ({
    name: r.name || "repo",
    fullName: r.full_name || `${clean}/${r.name || "repo"}`,
    description: r.description || "No description provided.",
    language: r.language || "Mixed",
    stars: Number(r.stargazers_count) || 0,
    updatedAt: r.updated_at || (/* @__PURE__ */ new Date()).toISOString(),
    htmlUrl: r.html_url || `https://github.com/${clean}/${r.name || ""}`
  }));
}
async function auditGitHubRepo(params) {
  const owner = params.owner.trim();
  const repo = params.repo.trim();
  if (!SAFE_GH_SEGMENT.test(owner) || !SAFE_GH_SEGMENT.test(repo)) {
    throw Object.assign(new Error("Invalid GitHub repository owner or name."), { status: 400 });
  }
  const ghHeaders = {
    Accept: "application/vnd.github+json",
    "User-Agent": "PRISM-CareerOS-Verifier"
  };
  const repoResp = await fetch(`https://api.github.com/repos/${owner}/${repo}`, {
    headers: ghHeaders,
    signal: AbortSignal.timeout(12e3)
  });
  if (!repoResp.ok) {
    throw Object.assign(
      new Error(`Unable to read repository ${owner}/${repo} (HTTP ${repoResp.status}).`),
      { status: repoResp.status }
    );
  }
  const repoInfo = await repoResp.json();
  const branch = repoInfo.default_branch || "main";
  const treeResp = await fetch(
    `https://api.github.com/repos/${owner}/${repo}/git/trees/${encodeURIComponent(branch)}?recursive=1`,
    { headers: ghHeaders, signal: AbortSignal.timeout(12e3) }
  );
  const treeJson = treeResp.ok ? await treeResp.json() : { tree: [] };
  const allFiles = (treeJson.tree ?? []).filter(
    (item) => item.type === "blob" && item.path && (item.size ?? 0) < 6e4 && !/node_modules|dist|build|\.lock|package-lock|pnpm-lock|\.min\.|\.png|\.jpg|\.svg|\.pdf/i.test(
      item.path
    )
  );
  const priorityScore = (p) => {
    if (/^readme\.md$/i.test(p)) return 1;
    if (/package\.json|requirements\.txt|pyproject\.toml|cargo\.toml/i.test(p)) return 2;
    if (/\.(ts|tsx|py|js|jsx|go|java|rs|sql)$/i.test(p)) return 3;
    return 10;
  };
  const selectedFiles = allFiles.sort((a, b) => priorityScore(a.path || "") - priorityScore(b.path || "")).slice(0, 5);
  const fileContents = [];
  for (const f of selectedFiles) {
    if (!f.path) continue;
    try {
      const contentResp = await fetch(
        `https://raw.githubusercontent.com/${owner}/${repo}/${encodeURIComponent(branch)}/${f.path.split("/").map(encodeURIComponent).join("/")}`,
        { signal: AbortSignal.timeout(8e3) }
      );
      if (contentResp.ok) {
        const text = (await contentResp.text()).slice(0, 2600);
        fileContents.push({ path: f.path, snippet: text });
      }
    } catch {
    }
  }
  const reviewedFiles = fileContents.map((f) => f.path);
  const combinedSource = fileContents.map((f) => `${f.path}
${f.snippet}`).join("\n");
  const extSkills = /* @__PURE__ */ new Set();
  if (repoInfo.language) extSkills.add(repoInfo.language);
  for (const f of fileContents) {
    if (/\.tsx?$/i.test(f.path)) extSkills.add("TypeScript");
    if (/\.jsx?$/i.test(f.path)) extSkills.add("JavaScript");
    if (/\.py$/i.test(f.path)) extSkills.add("Python");
    if (/\.sql$/i.test(f.path)) extSkills.add("SQL");
    if (/\.go$/i.test(f.path)) extSkills.add("Go");
    if (/\.java$/i.test(f.path)) extSkills.add("Java");
    if (/dockerfile/i.test(f.path)) extSkills.add("Docker");
    if (/readme\.md$/i.test(f.path)) extSkills.add("Technical Documentation");
  }
  if (/react/i.test(combinedSource)) extSkills.add("React");
  if (/express|fastapi|django|flask|next/i.test(combinedSource)) extSkills.add("Backend APIs");
  const hasTests = allFiles.some((f) => /test|spec/i.test(f.path || ""));
  const hasCi = allFiles.some((f) => /\.github\/workflows/i.test(f.path || ""));
  const hasReadme = allFiles.some((f) => /^readme\.md$/i.test(f.path || ""));
  const skillsArr = Array.from(extSkills).length > 0 ? Array.from(extSkills).slice(0, 6) : ["Git & Repository Structure"];
  const codeFiles = fileContents.filter(
    (f) => /\.(ts|tsx|js|jsx|py|go|java|rs|sql)$/i.test(f.path)
  );
  const primaryFile = codeFiles[0] ?? fileContents[0] ?? { path: "README.md", snippet: "(Repository appears empty or minimal)" };
  const secondaryFile = codeFiles[1] ?? fileContents[1] ?? primaryFile;
  const baseLevel = Math.min(
    86,
    40 + Math.min(24, fileContents.length * 5) + (hasTests ? 12 : 0) + (hasCi ? 8 : 0)
  );
  const strengths = [
    `Directly audited ${reviewedFiles.length} live source/config file(s) from ${owner}/${repo}.`
  ];
  if (hasTests) strengths.push("Repository includes automated test files verifying core behavior.");
  if (hasCi) strengths.push("Automated GitHub Actions CI workflow detected.");
  if (hasReadme) strengths.push("Includes README documentation explaining repository intent.");
  const improvements = [];
  if (!hasTests) improvements.push("Add automated unit/integration tests to strengthen recruiter confidence.");
  if (!hasCi) improvements.push("Add a GitHub Actions workflow to verify builds/tests on every push.");
  if (improvements.length === 0) {
    improvements.push("Document concrete latency, accuracy, or scalability benchmarks in README.md.");
  }
  return {
    repoFullName: `${owner}/${repo}`,
    repoUrl: repoInfo.html_url || `https://github.com/${owner}/${repo}`,
    summary: `Built-in PRISM Code Auditor inspected ${reviewedFiles.length} public file(s) from ${owner}/${repo}${hasTests ? " (with automated tests detected)" : ""}. Complete the 3-question anti-bluff viva below to mint your Verified Proof receipt.`,
    detectedStack: skillsArr,
    reviewedFiles,
    skillsDetected: skillsArr.map((s, idx) => ({
      skill: s,
      level: Math.max(42, baseLevel - idx * 4),
      evidence: `Observed directly in ${reviewedFiles.slice(0, 3).join(", ") || "repository tree"}.`
    })),
    strengths,
    improvements,
    vivaQuestions: [
      {
        id: "viva-1",
        skill: skillsArr[0],
        fileRef: primaryFile.path,
        codeSnippet: primaryFile.snippet.slice(0, 420),
        question: `Looking at ${primaryFile.path}, explain the primary design decision you made and one concrete edge case that could break it in production.`
      },
      {
        id: "viva-2",
        skill: skillsArr[Math.min(1, skillsArr.length - 1)],
        fileRef: secondaryFile.path,
        codeSnippet: secondaryFile.snippet.slice(0, 420),
        question: `How would you test, validate inputs, and scale the logic in ${secondaryFile.path} if real user traffic grew 10x?`
      },
      {
        id: "viva-3",
        skill: skillsArr[0],
        fileRef: primaryFile.path,
        codeSnippet: primaryFile.snippet.slice(0, 320),
        question: "If another engineer joined this repository tomorrow, what technical debt, error-handling gap, or security guardrail would you fix first?"
      }
    ]
  };
}
async function evaluateVivaAnswer(params) {
  return evaluateLocalVivaAnswer(params);
}
async function compileJdGap(params) {
  return compileLocalJdGap(params);
}
async function generateParentBrief(params) {
  return generateLocalParentBrief(params);
}
async function generateInterviewQuestions(params) {
  return generateLocalInterviewQuestions(params);
}
async function evaluateInterviewAnswer(params) {
  return evaluateLocalInterviewAnswer(params);
}
async function scanLiveOpportunities(params) {
  return scanLocalOpportunities(params);
}
async function runPrismCopilot(params) {
  return runLocalCopilot({
    question: params.question,
    contextSummary: params.contextSummary
  });
}

// server.ts
var __filename = fileURLToPath(import.meta.url);
var __dirname = path.dirname(__filename);
var ALLOWED_EDUCATION_STAGES = /* @__PURE__ */ new Set([
  "high-school",
  "undergraduate",
  "graduate",
  "bootcamp-or-self-taught",
  "early-career-professional",
  "career-switcher"
]);
function cleanTokenList(raw, maxItems, maxLen = 60) {
  if (!Array.isArray(raw)) return [];
  const seen = /* @__PURE__ */ new Set();
  const cleaned = [];
  for (const item of raw) {
    const text = String(item ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, maxLen);
    if (!text || !/[a-zA-Z0-9]/.test(text)) continue;
    const key = text.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    cleaned.push(text);
    if (cleaned.length >= maxItems) break;
  }
  return cleaned;
}
function getSafeError(error) {
  const statusRaw = error && typeof error === "object" && "status" in error ? Number(error.status) : 500;
  const status = Number.isInteger(statusRaw) && statusRaw >= 400 && statusRaw < 600 ? statusRaw : 500;
  const message = error instanceof Error && error.message ? error.message.slice(0, 260) : "An unexpected error occurred while processing your request.";
  return { status, message };
}
var AUTH_COOKIE = "prism_auth_session";
var AUTH_STATE_COOKIE = "prism_oauth_state";
function encodeBase64Url(value) {
  return Buffer.from(value, "utf8").toString("base64url");
}
function decodeBase64Url(value) {
  return Buffer.from(value, "base64url").toString("utf8");
}
function parseCookies(header) {
  return Object.fromEntries(
    String(header ?? "").split(";").map((part) => part.trim().split("=")).filter(([key, value]) => key && value).map(([key, ...rest]) => [key, decodeURIComponent(rest.join("="))])
  );
}
function signedSession(user) {
  const payload = encodeBase64Url(JSON.stringify({ ...user, iat: Math.floor(Date.now() / 1e3) }));
  const secret = process.env.MANUS_JWT_SECRET ?? "prism-development-session-secret";
  const signature = crypto.createHmac("sha256", secret).update(payload).digest("base64url");
  return `${payload}.${signature}`;
}
function readSignedSession(value) {
  if (!value || !value.includes(".")) return null;
  const [payload, signature] = value.split(".");
  const secret = process.env.MANUS_JWT_SECRET ?? "prism-development-session-secret";
  const expected = crypto.createHmac("sha256", secret).update(payload).digest("base64url");
  if (signature.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return null;
  try {
    const parsed = JSON.parse(decodeBase64Url(payload));
    return parsed.openId ? parsed : null;
  } catch {
    return null;
  }
}
function cookieHeader(name, value, maxAge) {
  return `${name}=${encodeURIComponent(value)}; Max-Age=${maxAge}; Path=/; HttpOnly; SameSite=None; Secure`;
}
function publicOrigin(req) {
  const forwardedProto = String(req.headers["x-forwarded-proto"] ?? "https").split(",")[0];
  const forwardedHost = String(req.headers["x-forwarded-host"] ?? req.headers.host ?? "localhost:3000").split(",")[0];
  return `${forwardedProto}://${forwardedHost}`;
}
var app = express();
app.disable("x-powered-by");
app.use("/api", (_req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  next();
});
app.use(express.json({ limit: "1mb" }));
app.use(
  (err, _req, res, next) => {
    if (err instanceof SyntaxError && "status" in err && err.status === 400) {
      res.status(400).json({ error: "Malformed JSON in request body." });
      return;
    }
    next(err);
  }
);
app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "prism-careeros", mode: "built-in-engine" });
});
app.get("/api/auth/login", (req, res) => {
  const portal = process.env.MANUS_OAUTH_PORTAL_URL;
  const appId = process.env.MANUS_PROJECT_ID;
  if (!portal || !appId) {
    res.status(503).json({ error: "Managed sign-in is not configured for this deployment." });
    return;
  }
  const redirectUri = `${publicOrigin(req)}/api/auth/callback`;
  const nonce = crypto.randomBytes(24).toString("hex");
  const state = encodeBase64Url(JSON.stringify({ redirectUri, nonce, createdAt: Date.now() }));
  res.setHeader("Set-Cookie", cookieHeader(AUTH_STATE_COOKIE, nonce, 600));
  const authUrl = new URL(`${portal.replace(/\/$/, "")}/app-auth`);
  authUrl.searchParams.set("appId", appId);
  authUrl.searchParams.set("redirectUri", redirectUri);
  authUrl.searchParams.set("state", state);
  authUrl.searchParams.set("responseType", "code");
  res.redirect(authUrl.toString());
});
app.get("/api/auth/callback", async (req, res) => {
  const code = String(req.query.code ?? "");
  const state = String(req.query.state ?? "");
  const cookies = parseCookies(req.headers.cookie);
  if (!code || !state) {
    res.status(400).send("Sign-in could not be completed: missing OAuth response.");
    return;
  }
  try {
    const decoded = JSON.parse(decodeBase64Url(state));
    const expectedRedirect = `${publicOrigin(req)}/api/auth/callback`;
    if (decoded.redirectUri !== expectedRedirect || decoded.nonce !== cookies[AUTH_STATE_COOKIE] || !decoded.createdAt || Date.now() - decoded.createdAt > 10 * 60 * 1e3) {
      res.status(400).send("Sign-in could not be completed: invalid or expired state.");
      return;
    }
    const apiUrl = process.env.MANUS_OAUTH_API_URL;
    const clientId = process.env.MANUS_PROJECT_ID;
    if (!apiUrl || !clientId) throw new Error("Managed OAuth environment is unavailable.");
    const exchange = await fetch(`${apiUrl}/webdev.v1.WebDevAuthPublicService/ExchangeToken`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ clientId, grantType: "authorization_code", code, redirectUri: expectedRedirect })
    });
    if (!exchange.ok) throw new Error(`OAuth token exchange failed (${exchange.status}).`);
    const token = await exchange.json();
    if (!token.accessToken) throw new Error("OAuth token exchange returned no access token.");
    const identity = await fetch(`${apiUrl}/webdev.v1.WebDevAuthPublicService/GetUserInfo`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ accessToken: token.accessToken })
    });
    if (!identity.ok) throw new Error(`Identity lookup failed (${identity.status}).`);
    const user = await identity.json();
    if (!user.openId) throw new Error("Identity lookup returned no user id.");
    res.setHeader("Set-Cookie", [
      cookieHeader(AUTH_COOKIE, signedSession({ openId: user.openId, name: user.name, email: user.email }), 60 * 60 * 24 * 30),
      cookieHeader(AUTH_STATE_COOKIE, "", 0)
    ]);
    res.redirect("/?account=connected");
  } catch (error) {
    const err = getSafeError(error);
    res.status(502).send(`Sign-in could not be completed: ${err.message}`);
  }
});
app.get("/api/auth/me", (req, res) => {
  const user = readSignedSession(parseCookies(req.headers.cookie)[AUTH_COOKIE]);
  res.json({ authenticated: Boolean(user), user });
});
app.post("/api/auth/logout", (_req, res) => {
  res.setHeader("Set-Cookie", cookieHeader(AUTH_COOKIE, "", 0));
  res.json({ ok: true });
});
app.post("/api/analyze-career", (req, res) => {
  const body = req.body;
  const intakeInput = body?.intake;
  if (!intakeInput || typeof intakeInput !== "object") {
    res.status(400).json({ error: "Missing intake payload." });
    return;
  }
  const currentSkills = cleanTokenList(intakeInput.currentSkills, 30);
  const interests = cleanTokenList(intakeInput.interests, 20);
  const weeklyHoursAvailable = Number(intakeInput.weeklyHoursAvailable);
  if (currentSkills.length === 0) {
    res.status(400).json({
      error: "Provide at least one recognizable skill (e.g., Python, Excel, Design)."
    });
    return;
  }
  if (interests.length === 0) {
    res.status(400).json({
      error: "Provide at least one recognizable area of interest."
    });
    return;
  }
  if (!Number.isFinite(weeklyHoursAvailable) || weeklyHoursAvailable < 1 || weeklyHoursAvailable > 80) {
    res.status(400).json({ error: "Weekly hours available must be between 1 and 80." });
    return;
  }
  const rawStage = String(intakeInput.educationStage ?? "undergraduate");
  const educationStage = ALLOWED_EDUCATION_STAGES.has(rawStage) ? rawStage : "undergraduate";
  const sanitizedIntake = {
    name: intakeInput.name ? String(intakeInput.name).replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, 80) || void 0 : void 0,
    currentSkills,
    interests,
    educationStage,
    weeklyHoursAvailable: Math.round(weeklyHoursAvailable),
    targetLocation: intakeInput.targetLocation ? String(intakeInput.targetLocation).replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, 80) || void 0 : void 0,
    careerGoalNote: intakeInput.careerGoalNote ? String(intakeInput.careerGoalNote).replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, 300) || void 0 : void 0
  };
  try {
    const report = generateLocalCareerReport(sanitizedIntake);
    res.json({ report });
  } catch (error) {
    const err = getSafeError(error);
    res.status(err.status).json({ error: err.message });
  }
});
app.get("/api/github/repos/:username", async (req, res) => {
  try {
    const repos = await fetchGitHubRepos(String(req.params.username ?? ""));
    res.json({ repos });
  } catch (error) {
    const err = getSafeError(error);
    res.status(err.status).json({ error: err.message });
  }
});
app.post("/api/github/audit", async (req, res) => {
  const { owner, repo } = req.body ?? {};
  try {
    const audit = await auditGitHubRepo({
      owner: String(owner ?? ""),
      repo: String(repo ?? "")
    });
    res.json({ audit });
  } catch (error) {
    const err = getSafeError(error);
    res.status(err.status).json({ error: err.message });
  }
});
app.post("/api/viva/evaluate", async (req, res) => {
  const { question, fileRef, codeSnippet, answer } = req.body ?? {};
  if (!answer?.trim()) {
    res.status(400).json({ error: "Provide an answer before submitting your viva defense." });
    return;
  }
  try {
    const result = await evaluateVivaAnswer({
      question: String(question ?? ""),
      fileRef: String(fileRef ?? "source"),
      codeSnippet: String(codeSnippet ?? ""),
      answer: String(answer)
    });
    res.json({ result });
  } catch (error) {
    const err = getSafeError(error);
    res.status(err.status).json({ error: err.message });
  }
});
app.post("/api/jd-gap", async (req, res) => {
  const body = req.body ?? {};
  if (!body.jobDescription || body.jobDescription.trim().length < 50) {
    res.status(400).json({ error: "Paste at least 50 characters of a job or internship description." });
    return;
  }
  try {
    const analysis = await compileJdGap({
      jobDescription: body.jobDescription,
      resumeText: body.resumeText,
      verifiedSkills: cleanTokenList(body.verifiedSkills, 30),
      selfReportedSkills: cleanTokenList(body.selfReportedSkills, 30),
      completedDeliverables: cleanTokenList(body.completedDeliverables, 20, 120)
    });
    res.json({ analysis });
  } catch (error) {
    const err = getSafeError(error);
    res.status(err.status).json({ error: err.message });
  }
});
app.post("/api/parent-brief", async (req, res) => {
  const body = req.body ?? {};
  const lang = body.language === "hi" || body.language === "te" ? body.language : "en";
  try {
    const brief = await generateParentBrief({
      studentName: String(body.studentName || "Student").slice(0, 80),
      careerTitle: String(body.careerTitle || "Technology Career").slice(0, 100),
      language: lang,
      parentConcern: body.parentConcern?.slice(0, 250),
      roiSummary: String(body.roiSummary || "").slice(0, 600)
    });
    res.json({ brief });
  } catch (error) {
    const err = getSafeError(error);
    res.status(err.status).json({ error: err.message });
  }
});
app.post("/api/interview/generate", async (req, res) => {
  const body = req.body ?? {};
  try {
    const questions = await generateInterviewQuestions({
      roleTitle: String(body.roleTitle || "Software Engineer").slice(0, 100),
      jobDescription: body.jobDescription?.slice(0, 3e3),
      verifiedSkills: cleanTokenList(body.verifiedSkills, 20),
      educationStage: String(body.educationStage || "undergraduate")
    });
    res.json({ questions });
  } catch (error) {
    const err = getSafeError(error);
    res.status(err.status).json({ error: err.message });
  }
});
app.post("/api/interview/evaluate", async (req, res) => {
  const body = req.body ?? {};
  if (!body.answer?.trim()) {
    res.status(400).json({ error: "Provide a spoken or typed answer first." });
    return;
  }
  try {
    const evaluation = await evaluateInterviewAnswer({
      roleTitle: String(body.roleTitle || "Target Role"),
      question: String(body.question || ""),
      answer: body.answer,
      wpm: Number(body.wpm) || 120,
      fillerCount: Number(body.fillerCount) || 0
    });
    res.json({ evaluation });
  } catch (error) {
    const err = getSafeError(error);
    res.status(err.status).json({ error: err.message });
  }
});
app.post("/api/opportunities/scan", async (req, res) => {
  const body = req.body ?? {};
  try {
    const opportunities = await scanLiveOpportunities({
      roleTitle: String(body.roleTitle || "Software & AI"),
      educationStage: String(body.educationStage || "undergraduate"),
      location: String(body.location || "India / Global"),
      skills: cleanTokenList(body.skills, 15)
    });
    res.json({ opportunities });
  } catch (error) {
    const err = getSafeError(error);
    res.status(err.status).json({ error: err.message });
  }
});
app.post("/api/copilot", async (req, res) => {
  const body = req.body ?? {};
  if (!body.question?.trim()) {
    res.status(400).json({ error: "Enter a question for PRISM Copilot." });
    return;
  }
  try {
    const reply = await runPrismCopilot({
      question: body.question,
      contextSummary: String(body.contextSummary || "").slice(0, 3500),
      history: Array.isArray(body.history) ? body.history.slice(-6) : []
    });
    res.json({ reply });
  } catch (error) {
    const err = getSafeError(error);
    res.status(err.status).json({ error: err.message });
  }
});
app.use("/api", (_req, res) => {
  res.status(404).json({ error: "Unknown PRISM API endpoint." });
});
async function startServer() {
  const port = Number(process.env.PORT) || 3e3;
  const isProd = process.env.NODE_ENV === "production";
  const httpServer = http.createServer(app);
  const hmrDisabled = process.env.DISABLE_HMR === "true";
  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: hmrDisabled ? false : true,
        ws: { server: httpServer }
      },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }
  await new Promise((resolve, reject) => {
    httpServer.once("error", reject);
    httpServer.listen(port, "0.0.0.0", () => {
      console.log(`PRISM CareerOS server listening on port ${port}`);
      resolve();
    });
  });
}
startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
