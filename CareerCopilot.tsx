import { useState } from 'react';
import { Bot, Send, Sparkles, X } from 'lucide-react';
import type {
  CareerOSState,
  CareerProgressState,
  CareerReport,
  CopilotMessage,
} from '../types/career';
import { computeReadinessBreakdown } from '../utils/workspaceEngine';

interface CareerCopilotProps {
  open: boolean;
  onToggle: (open: boolean) => void;
  report: CareerReport | null;
  progress: CareerProgressState;
  osState: CareerOSState;
  onAddMessages: (msgs: CopilotMessage[]) => void;
}

const SUGGESTED_PROMPTS = [
  'What should I focus on this week?',
  'How do I raise my Readiness Score fastest?',
  'Should I pivot or stay on my top career path?',
  'Prep me for my next deadline or assessment.',
];

export function CareerCopilot({
  open,
  onToggle,
  report,
  progress,
  osState,
  onAddMessages,
}: CareerCopilotProps) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const buildContextSummary = () => {
    const r = computeReadinessBreakdown(report, progress, osState);
    const verified = osState.verifiedProofs.map((p) => `${p.skill} (${p.score}/100 via ${p.method})`);
    const missedCount = progress.missedTaskIds?.length ?? 0;
    const nextApps = osState.applications
      .slice(0, 4)
      .map((a) => `${a.title} [${a.stage}${a.deadline ? `, due ${a.deadline}` : ''}]`);

    return [
      `Student: ${report?.intakeSnapshot.name || 'Candidate'} (${report?.intakeSnapshot.educationStage || 'unspecified'})`,
      `Target Role: ${report?.careerPaths[0]?.title || 'Not set'} | Bandwidth: ${report?.intakeSnapshot.weeklyHoursAvailable || 10} hrs/week`,
      `Composite Readiness: ${r.total}/100 (Direction ${r.direction.score}/15, Proven ${r.provenSkills.score}/25, Roadmap ${r.roadmapExecution.score}/20, JD Fit ${r.jobFit.score}/15, Interview ${r.interviewReadiness.score}/15, Apps ${r.applications.score}/10)`,
      `Verified Skills: ${verified.join(', ') || 'None yet'}`,
      `Skill Gaps: ${report?.skillGaps.map((g) => `${g.skill} (${g.priority})`).join(', ') || 'None'}`,
      `Roadmap Progress: ${progress.completedTaskIds.length} completed, ${missedCount} missed/slipped`,
      `Applications: ${nextApps.join('; ') || 'None tracked'}`,
    ].join('\n');
  };

  const buildLocalContextReply = (q: string): string => {
    const r = computeReadinessBreakdown(report, progress, osState);
    const lower = q.toLowerCase();
    const missedCount = progress.missedTaskIds?.length ?? 0;
    const topRole = report?.careerPaths[0]?.title ?? 'your target role';
    const topGap = report?.skillGaps[0]?.skill ?? 'your top critical gap';

    if (lower.includes('readiness') || lower.includes('score')) {
      return `Your current PRISM Readiness Index is ${r.total}/100. The fastest high-leverage gain is Proof of Work (${r.provenSkills.score}/25) — pass one Sandbox challenge or GitHub Viva in Proof Studio (+7 pts) and compile a real JD in Gap & ATS Studio (currently ${r.jobFit.score}/15).`;
    }
    if (lower.includes('pivot') || lower.includes('switch')) {
      return `Before switching away from ${topRole}, open Skill Graph & Pivot Map to run the What-If Career Transfer simulator. You keep all ${osState.verifiedProofs.length} verified skills across overlapping roles, and you can compare 10-year earnings in the ROI Simulator first.`;
    }
    if (lower.includes('deadline') || lower.includes('assessment') || lower.includes('interview')) {
      const nextApp = osState.applications[0];
      return nextApp
        ? `Your nearest tracked item is "${nextApp.title}" (${nextApp.stage}${nextApp.deadline ? `, due ${nextApp.deadline}` : ''}). Move it to the Interview column in Market Mirror to generate a 48-hour cram brief, then practice 5 role-specific questions in Interview Lab.`
        : `You have no active deadlines tracked yet. Open Market Mirror to shortlist verified hackathons, scholarships, or internships and export .ics calendar reminders.`;
    }
    return `Focus plan for ${topRole} (${report?.intakeSnapshot.weeklyHoursAvailable ?? 10} hrs/week): ${
      missedCount > 0
        ? `First, open Career Analysis and approve the GPS reroute for your ${missedCount} slipped milestone(s). `
        : ''
    }Next, prioritize "${topGap}" and verify at least one deliverable in Proof Studio so your Proof Passport stays 100% evidence-backed.`;
  };

  const sendMessage = async (textOverride?: string) => {
    const question = (textOverride ?? input).trim();
    if (!question || loading) return;
    setInput('');

    const userMsg: CopilotMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: question,
      timestamp: new Date().toISOString(),
      source: 'local-context',
    };

    setLoading(true);
    try {
      const resp = await fetch('/api/copilot', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          question,
          contextSummary: buildContextSummary(),
          history: osState.copilotMessages.slice(-6).map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const data = (await resp.json()) as { reply?: string; error?: string };
      const replyContent = resp.ok && data.reply ? data.reply : buildLocalContextReply(question);
      const replyMsg: CopilotMessage = {
        id: `a-${Date.now() + 1}`,
        role: 'assistant',
        content: replyContent,
        timestamp: new Date().toISOString(),
        source: 'local-context',
      };
      onAddMessages([userMsg, replyMsg]);
    } catch {
      onAddMessages([
        userMsg,
        {
          id: `a-${Date.now() + 1}`,
          role: 'assistant',
          content: buildLocalContextReply(question),
          timestamp: new Date().toISOString(),
          source: 'local-context',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => onToggle(true)}
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-slate-900 px-4 py-3 text-xs font-semibold text-white shadow-lg hover:bg-blue-700 transition-colors print:hidden"
        aria-label="Open PRISM Career Copilot"
      >
        <Bot className="h-4 w-4" aria-hidden="true" />
        <span>PRISM Copilot</span>
      </button>
    );
  }

  return (
    <aside
      aria-label="PRISM Career Copilot"
      className="fixed bottom-4 right-4 z-50 flex h-[540px] max-h-[82vh] w-[calc(100vw-2rem)] max-w-md flex-col rounded-2xl border border-slate-200 bg-white shadow-2xl print:hidden"
    >
      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <p className="font-display text-sm font-bold text-slate-900">PRISM Career Copilot</p>
            <p className="text-[11px] text-slate-500">
              Built-In Context-Linked Career Engine
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onToggle(false)}
          aria-label="Close Copilot"
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {osState.copilotMessages.map((m) => (
          <div
            key={m.id}
            className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                m.role === 'user'
                  ? 'bg-blue-600 text-white'
                  : 'border border-slate-200 bg-slate-50 text-slate-800'
              }`}
            >
              {m.content}
            </div>
            {m.role === 'assistant' && (
              <span className="mt-1 text-[10px] text-slate-400">
                PRISM Career Engine · Context-linked
              </span>
            )}
          </div>
        ))}
        {loading && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-500">
            Analyzing your live roadmap, verified skills, and deadlines…
          </div>
        )}
      </div>

      <div className="border-t border-slate-100 px-3 pt-2 pb-1 flex flex-wrap gap-1.5">
        {SUGGESTED_PROMPTS.map((p) => (
          <button
            key={p}
            type="button"
            disabled={loading}
            onClick={() => sendMessage(p)}
            className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
          >
            {p}
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void sendMessage();
        }}
        className="flex items-center gap-2 border-t border-slate-200 p-3"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about your roadmap, pivots, or deadlines..."
          className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          aria-label="Send message"
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
        </button>
      </form>
    </aside>
  );
}
