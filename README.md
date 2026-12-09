# PRISM CareerOS v2.0 — Keyless Career Operating System

PRISM CareerOS v2.0 is a full-stack, installable Career Operating System (Web, PWA for desktop/mobile, and Windows Desktop `.exe`) that runs **100% out of the box with zero API keys, zero quota limits, and zero 429/503 errors**.

## Keyless Built-In Engine

All 10 interconnected modules run directly on the built-in PRISM Career Intelligence Engine (`server/localCareerEngine.ts`) plus live public GitHub repository inspection (`server/prismModules.ts`):

1. **Command Center**: Composite Readiness Score (0–100), 6-factor breakdown, Demo Workspaces (Rohan / Ananya), and Activity Log.
2. **Quick Intake**: Multi-domain career engine generating ranked paths, match rationale, prioritized skill gaps, 30/60/90-day roadmap, market citations, and resume bullets (with automatic offline fallback).
3. **Career Analysis & Adaptive GPS**: 30/60/90-day checklist, Google Calendar / `.ics` sync, and 1-click Missed-Deadline GPS Reroute.
4. **Market Mirror & Opportunity Radar**: Verified internships, fellowships, scholarships, and competitions with Kanban pipeline tracker.
5. **Simulator & Parent Brief**: 10-year Career ROI & Break-Even Simulator, Day-in-the-Life Test-Drive, and multilingual Parent Reality Brief (English, Hindi, Telugu).
6. **Proof Studio**: Real public GitHub repository file inspection, viva defense evaluator, and Verified Skill Receipts.
7. **JD Gap & ATS Optimizer**: Job Description keyword matcher, hireability score, 4-week gap sprint injector, and evidence-locked ATS resume bullet builder.
8. **Interview Lab**: Role-tailored mock interviews with speech-to-text, WPM & filler-word delivery analytics, STAR coverage scoring, and actionable rubric feedback.
9. **Peer & Mentor Hub**: Accountability pods, mentor office-hour booking, and structured peer review checklists.
10. **Career Copilot**: Persistent context-aware assistant reading your live Readiness Score, roadmap tasks, verified proofs, and JD gaps.

## Install as a Desktop or Mobile App (PWA)

Open the hosted HTTPS URL in Chrome, Edge, or Safari and click **Install App** (or use browser menu → **Install PRISM CareerOS** / **Add to Home Screen**). Saved reports, roadmaps, and Quick Intake analysis continue working even offline.

## Development

Requires Node.js 22 and pnpm 11.25.0.

```sh
pnpm install --frozen-lockfile
pnpm check
pnpm test
pnpm build
NODE_ENV=production pnpm start
```

The Express server and frontend are deployed in one container. API routes are never handled by the SPA fallback, and API responses use `Cache-Control: no-store`. The Dockerfile builds the client and bundled ESM backend. `/api/health` is the readiness endpoint.

The app owns its manifest and service worker via vite-plugin-pwa. No external API keys or secrets are required anywhere in the client or server.
