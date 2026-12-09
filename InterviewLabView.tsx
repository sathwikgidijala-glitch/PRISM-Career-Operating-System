import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Flame,
  Mic,
  MicOff,
  Play,
  RotateCcw,
  Shield,
  Sparkles,
  Swords,
  Volume2,
  Zap,
} from 'lucide-react';
import type {
  CareerOSState,
  CareerReport,
  InterviewAnswerEvaluation,
  InterviewQuestionItem,
  InterviewSessionRecord,
} from '../types/career';
import { analyzeInterviewDelivery } from '../utils/workspaceEngine';

interface InterviewLabViewProps {
  report: CareerReport | null;
  osState: CareerOSState;
  onSaveSession: (session: InterviewSessionRecord) => void;
  onBossBattleWon?: (bossName: string, rank: string) => void;
}

const BOSS_PERSONAS = [
  {
    id: 'founder',
    name: 'Startup Founder',
    title: 'Speed & Ownership Boss',
    taunt: 'Show me what you actually shipped — skip textbook theory!',
    color: 'from-amber-500 to-orange-600',
  },
  {
    id: 'bar-raiser',
    name: 'FAANG Bar-Raiser',
    title: 'Scale & Edge-Case Boss',
    taunt: 'What happens at 10x traffic? Give me exact trade-offs and numbers.',
    color: 'from-rose-600 to-purple-700',
  },
  {
    id: 'panel',
    name: 'UPSC / Executive Board',
    title: 'Ethics & Composure Boss',
    taunt: 'Stay structured, balanced, and grounded under pressure.',
    color: 'from-indigo-600 to-cyan-600',
  },
] as const;

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  onresult: ((ev: { results: ArrayLike<{ 0: { transcript: string } }> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

function buildFallbackQuestions(role: string, skills: string[]): InterviewQuestionItem[] {
  const s1 = skills[0] || 'your core technical stack';
  const s2 = skills[1] || 'system reliability';
  return [
    {
      id: 'q1',
      type: 'technical',
      focusSkill: s1,
      question: `Walk through a concrete project where you used ${s1}. What architectural trade-off did you make and why?`,
    },
    {
      id: 'q2',
      type: 'resume-probe',
      focusSkill: s2,
      question: `Suppose your ${s2} implementation starts failing for 15% of users under peak load. How would you diagnose and fix it step by step?`,
    },
    {
      id: 'q3',
      type: 'behavioral',
      focusSkill: 'Execution & Ownership',
      question: `Tell me about a time you missed a deadline or hit an unexpected blocker on a ${role}-related project. How did you recover?`,
    },
    {
      id: 'q4',
      type: 'technical',
      focusSkill: 'Testing & Quality',
      question: `How do you verify that your work for a ${role} role actually meets user or production requirements before shipping?`,
    },
    {
      id: 'q5',
      type: 'behavioral',
      focusSkill: 'Communication',
      question: `Why are you targeting ${role} right now, and what specific proof of work distinguishes you from other applicants?`,
    },
  ];
}

export function InterviewLabView({
  report,
  osState,
  onSaveSession,
  onBossBattleWon,
}: InterviewLabViewProps) {
  const defaultRole = report?.careerPaths[0]?.title || 'Applied AI / Software Engineer Intern';
  const [roleTitle, setRoleTitle] = useState(defaultRole);
  const [jdOptional, setJdOptional] = useState('');
  const [selectedBossId, setSelectedBossId] = useState<(typeof BOSS_PERSONAS)[number]['id']>('founder');
  const [activeHint, setActiveHint] = useState<string | null>(null);
  const [questions, setQuestions] = useState<InterviewQuestionItem[]>([]);
  const [qIdx, setQIdx] = useState(0);
  const [answer, setAnswer] = useState('');
  const [elapsedSec, setElapsedSec] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [voiceSupported] = useState(() => {
    if (typeof window === 'undefined') return false;
    const w = window as unknown as Record<string, unknown>;
    return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
  });
  const [generating, setGenerating] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [evaluations, setEvaluations] = useState<InterviewAnswerEvaluation[]>([]);
  const [latestFeedback, setLatestFeedback] = useState<InterviewAnswerEvaluation | null>(null);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  const liveDelivery = useMemo(
    () => analyzeInterviewDelivery(answer, Math.max(5, elapsedSec)),
    [answer, elapsedSec]
  );

  const startInterview = async () => {
    setGenerating(true);
    setEvaluations([]);
    setLatestFeedback(null);
    setQIdx(0);
    setAnswer('');
    setElapsedSec(0);
    setTimerRunning(true);

    const skillPool = [
      ...osState.verifiedProofs.map((p) => p.skill),
      ...(report?.intakeSnapshot.currentSkills ?? []),
    ];

    try {
      const resp = await fetch('/api/interview/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          roleTitle,
          jobDescription: jdOptional.trim() || undefined,
          verifiedSkills: skillPool,
          educationStage: report?.intakeSnapshot.educationStage || 'undergraduate',
        }),
      });
      const data = (await resp.json()) as { questions?: InterviewQuestionItem[] };
      if (resp.ok && Array.isArray(data.questions) && data.questions.length > 0) {
        setQuestions(data.questions);
      } else {
        setQuestions(buildFallbackQuestions(roleTitle, skillPool));
      }
    } catch {
      setQuestions(buildFallbackQuestions(roleTitle, skillPool));
    } finally {
      setGenerating(false);
    }
  };

  const toggleRecording = () => {
    if (!voiceSupported) return;
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      return;
    }
    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Ctor) return;
    const rec = new Ctor();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = 'en-IN';
    rec.onresult = (event) => {
      let full = '';
      for (let i = 0; i < event.results.length; i++) {
        full += event.results[i][0].transcript + ' ';
      }
      setAnswer(full.trim());
    };
    rec.onerror = () => setIsRecording(false);
    rec.onend = () => setIsRecording(false);
    recognitionRef.current = rec;
    rec.start();
    setIsRecording(true);
    setTimerRunning(true);
  };

  const speakQuestion = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'en-IN';
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utter);
  };

  const submitAnswer = async () => {
    const q = questions[qIdx];
    if (!q || !answer.trim()) return;
    recognitionRef.current?.stop();
    setIsRecording(false);
    setTimerRunning(false);
    setEvaluating(true);

    const delivery = analyzeInterviewDelivery(answer, Math.max(5, elapsedSec));

    try {
      let score = 6.5;
      let whatWorked = 'Clear core point.';
      let makeItStronger = 'Add explicit STAR framing and concrete technical evidence.';
      let modelTemplate =
        '[Adapt with your real facts] Situation: [project context] -> Task: [exact goal] -> Action: [specific engineering choice] -> Result: [measured outcome].';

      try {
        const resp = await fetch('/api/interview/evaluate', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            roleTitle,
            question: q.question,
            answer,
            wpm: delivery.wpm,
            fillerCount: delivery.fillerCount,
          }),
        });
        const data = (await resp.json()) as {
          evaluation?: { score: number; whatWorked: string; makeItStronger: string; modelTemplate: string };
        };
        if (resp.ok && data.evaluation) {
          score = data.evaluation.score;
          whatWorked = data.evaluation.whatWorked;
          makeItStronger = data.evaluation.makeItStronger;
          modelTemplate = data.evaluation.modelTemplate;
        } else {
          throw new Error('Fallback to local rubric');
        }
      } catch {
        const starHits = Object.values(delivery.starCoverage).filter(Boolean).length;
        const lengthPts = delivery.wordCount >= 45 ? 3 : delivery.wordCount >= 22 ? 2 : 1;
        const fillerPenalty = Math.min(1.5, delivery.fillerCount * 0.3);
        score = Math.max(2, Math.min(9.5, Number((2.5 + starHits * 1.2 + lengthPts - fillerPenalty).toFixed(1))));
        whatWorked =
          starHits >= 3
            ? `Good STAR completeness (${starHits}/4) with ${delivery.wordCount} words at ~${delivery.wpm} WPM.`
            : `Answered directly in ${delivery.wordCount} words.`;
        makeItStronger =
          delivery.fillerCount > 2
            ? `Trim ${delivery.fillerCount} filler word(s) (${delivery.fillersFound.join(', ')}) and quantify the result.`
            : !delivery.starCoverage.result
              ? 'Include a concrete measurable result (latency, accuracy, users, or grade) from your actual work.'
              : 'Briefly contrast the alternative option you rejected to show senior trade-off reasoning.';
      }

      const record: InterviewAnswerEvaluation = {
        questionId: q.id,
        question: q.question,
        answer,
        score,
        whatWorked,
        makeItStronger,
        modelTemplate,
        delivery,
      };
      const nextEvals = [...evaluations, record];
      setEvaluations(nextEvals);
      setLatestFeedback(record);

      if (qIdx + 1 >= questions.length) {
        const avgScore = Number(
          (nextEvals.reduce((a, b) => a + b.score, 0) / nextEvals.length).toFixed(1)
        );
        const avgWpm = Math.round(
          nextEvals.reduce((a, b) => a + b.delivery.wpm, 0) / nextEvals.length
        );
        const totalFillers = nextEvals.reduce((a, b) => a + b.delivery.fillerCount, 0);
        onSaveSession({
          id: `int-${Date.now()}`,
          roleTitle,
          completedAt: new Date().toISOString(),
          averageScore: avgScore,
          averageWpm: avgWpm,
          totalFillers,
          evaluations: nextEvals,
        });
      }
    } finally {
      setEvaluating(false);
    }
  };

  const nextQuestion = () => {
    setLatestFeedback(null);
    setAnswer('');
    setElapsedSec(0);
    setQIdx((i) => i + 1);
    setTimerRunning(true);
  };

  const currentQuestion = questions[qIdx];
  const sessionDone = questions.length > 0 && evaluations.length === questions.length;
  const activeBoss = BOSS_PERSONAS.find((b) => b.id === selectedBossId) ?? BOSS_PERSONAS[0];
  const bossDamage = evaluations.reduce((sum, e) => sum + Math.round(e.score * 2.5), 0);
  const bossHp = Math.max(0, 100 - bossDamage);
  const avgSessionScore = evaluations.length
    ? evaluations.reduce((a, b) => a + b.score, 0) / evaluations.length
    : 0;
  const battleRank = avgSessionScore >= 8.5 ? 'S' : avgSessionScore >= 7 ? 'A' : avgSessionScore >= 5.5 ? 'B' : 'C';

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
          <Swords className="h-3.5 w-3.5" aria-hidden="true" />
          Boss Battle Arena · Voice &amp; STAR Analytics
        </span>
        <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          Boss Battle Mock Interview Arena
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Pick an interviewer boss persona, deal damage with strong STAR + quantified answers, use tactical power-up hints, and earn S/A/B battle ranks!
        </p>
      </div>

      {/* Setup Card */}
      {questions.length === 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Choose Your Interview Boss Persona
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {BOSS_PERSONAS.map((boss) => {
                const picked = boss.id === selectedBossId;
                return (
                  <button
                    key={boss.id}
                    type="button"
                    onClick={() => setSelectedBossId(boss.id)}
                    className={`rounded-xl border p-3.5 text-left transition-all ${
                      picked
                        ? 'border-blue-500 bg-blue-50/70 shadow-sm'
                        : 'border-slate-200 bg-slate-50 hover:border-blue-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={`inline-flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br ${boss.color} text-white`}>
                        <Flame className="h-3.5 w-3.5" />
                      </span>
                      <span className="text-[10px] font-bold uppercase text-slate-500">{boss.title}</span>
                    </div>
                    <p className="mt-2 font-display text-sm font-bold text-slate-900">{boss.name}</p>
                    <p className="mt-0.5 text-[11px] text-slate-600">&ldquo;{boss.taunt}&rdquo;</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700" htmlFor="interview-role">
                Target Role
              </label>
              <input
                id="interview-role"
                type="text"
                value={roleTitle}
                onChange={(e) => setRoleTitle(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700" htmlFor="interview-jd">
                Optional Job Description Context
              </label>
              <input
                id="interview-jd"
                type="text"
                value={jdOptional}
                onChange={(e) => setJdOptional(e.target.value)}
                placeholder="Paste key requirements or company focus (optional)"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="button"
            disabled={generating || !roleTitle.trim()}
            onClick={startInterview}
            className="prism-cta inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold text-white disabled:opacity-50"
          >
            <Play className="h-4 w-4" aria-hidden="true" />
            {generating ? 'Summoning Boss & 5 Questions…' : `Challenge ${activeBoss.name} (5 Rounds)`}
          </button>
        </section>
      )}

      {/* Boss HP & Tactical Power-Ups HUD during active session */}
      {questions.length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1">
            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${activeBoss.color} text-white shadow-md`}>
              <Shield className="h-5 w-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between text-xs font-bold">
                <span>{activeBoss.name} · {sessionDone ? `Final Rank: ${battleRank}` : `HP ${bossHp}/100`}</span>
                <span className="font-mono-tabular text-rose-600">{bossHp === 0 ? 'DEFEATED!' : `${bossHp}% HP`}</span>
              </div>
              <div className="mt-1.5 h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className={`h-full rounded-full bg-gradient-to-r ${activeBoss.color} transition-all duration-500`}
                  style={{ width: `${bossHp}%` }}
                />
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() =>
                setActiveHint('STAR Power-Up: Open with 1-sentence Situation -> Your exact Task -> 2 concrete Actions -> Quantified Result (% / ms / users).')
              }
              className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-[11px] font-bold text-amber-800 hover:bg-amber-100"
            >
              <Zap className="h-3 w-3" />
              STAR Hint
            </button>
            <button
              type="button"
              onClick={() =>
                setActiveHint('Metrics Power-Up: Name a real bottleneck, a tool you used, and a concrete before/after change (e.g., cut load time 45% or saved 4 hrs/wk).')
              }
              className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-[11px] font-bold text-blue-700 hover:bg-blue-100"
            >
              <Sparkles className="h-3 w-3" />
              Metrics Boost
            </button>
            {sessionDone && onBossBattleWon && (
              <button
                type="button"
                onClick={() => onBossBattleWon(activeBoss.name, battleRank)}
                className="prism-cta rounded-lg px-3 py-1.5 text-[11px] font-bold text-white"
              >
                Claim Rank {battleRank} Reward (+75 XP)
              </button>
            )}
          </div>
        </section>
      )}
      {activeHint && questions.length > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-2.5 text-xs font-semibold text-amber-900 flex items-center justify-between gap-2">
          <span>{activeHint}</span>
          <button type="button" onClick={() => setActiveHint(null)} className="text-[11px] underline shrink-0">
            Dismiss
          </button>
        </div>
      )}

      {/* Active Interview Question */}
      {currentQuestion && !sessionDone && (
        <section className="rounded-2xl border-2 border-blue-200 bg-white p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="font-mono-tabular rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-bold text-blue-800">
                Question {qIdx + 1} / {questions.length}
              </span>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold capitalize text-slate-700">
                {currentQuestion.type} · {currentQuestion.focusSkill}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 font-mono-tabular text-xs font-semibold text-slate-600">
                <Clock className="h-3.5 w-3.5" />
                {Math.floor(elapsedSec / 60)}:{String(elapsedSec % 60).padStart(2, '0')}
              </span>
              <button
                type="button"
                onClick={() => speakQuestion(currentQuestion.question)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                <Volume2 className="h-3.5 w-3.5 text-blue-600" />
                Read Aloud
              </button>
            </div>
          </div>

          <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900">
            {currentQuestion.question}
          </h2>

          {/* Live Delivery Telemetry Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <p className="text-[11px] text-slate-500">Speaking Pace</p>
              <p className={`font-mono-tabular text-lg font-bold ${liveDelivery.wpm >= 110 && liveDelivery.wpm <= 165 ? 'text-emerald-700' : 'text-slate-900'}`}>
                {liveDelivery.wpm} WPM
              </p>
              <p className="text-[10px] text-slate-500">Ideal: 115–155 WPM</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <p className="text-[11px] text-slate-500">Filler Words</p>
              <p className={`font-mono-tabular text-lg font-bold ${liveDelivery.fillerCount > 2 ? 'text-amber-700' : 'text-emerald-700'}`}>
                {liveDelivery.fillerCount}
              </p>
              <p className="text-[10px] text-slate-500 truncate">
                {liveDelivery.fillersFound.join(', ') || 'Clean delivery'}
              </p>
            </div>
            <div className="col-span-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
              <p className="text-[11px] text-slate-500 mb-1.5">Live STAR Structure Meter</p>
              <div className="flex flex-wrap gap-1.5">
                {(['situation', 'task', 'action', 'result'] as const).map((k) => {
                  const hit = liveDelivery.starCoverage[k];
                  return (
                    <span
                      key={k}
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                        hit ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-500'
                      }`}
                    >
                      {k[0]} · {k}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>

          <textarea
            value={answer}
            onChange={(e) => {
              setAnswer(e.target.value);
              if (!timerRunning) setTimerRunning(true);
            }}
            rows={5}
            disabled={Boolean(latestFeedback)}
            placeholder="Speak using the microphone button or type your answer here using Situation → Task → Action → Result..."
            className="w-full rounded-xl border border-slate-200 p-3.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none disabled:bg-slate-50"
          />

          {!latestFeedback ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                disabled={!voiceSupported}
                onClick={toggleRecording}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-colors ${
                  isRecording
                    ? 'bg-rose-600 text-white hover:bg-rose-700'
                    : 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 disabled:opacity-40'
                }`}
              >
                {isRecording ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4 text-blue-600" />}
                {voiceSupported
                  ? isRecording
                    ? 'Stop Microphone'
                    : 'Speak Answer (Voice)'
                  : 'Voice Unavailable (Use Chrome/Edge)'}
              </button>

              <button
                type="button"
                disabled={evaluating || !answer.trim()}
                onClick={submitAnswer}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-40"
              >
                <Sparkles className="h-4 w-4" />
                {evaluating ? 'Scoring Answer & Delivery…' : 'Submit Answer for Scoring'}
              </button>
            </div>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900">Rubric Evaluation</span>
                <span
                  className={`font-mono-tabular rounded-full px-2.5 py-0.5 text-sm font-bold ${
                    latestFeedback.score >= 8
                      ? 'bg-emerald-100 text-emerald-800'
                      : latestFeedback.score >= 5
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-rose-100 text-rose-800'
                  }`}
                >
                  {latestFeedback.score} / 10
                </span>
              </div>
              <p className="text-slate-800">
                <strong>What worked:</strong> {latestFeedback.whatWorked}
              </p>
              <p className="text-slate-800">
                <strong>Make it stronger:</strong> {latestFeedback.makeItStronger}
              </p>
              <div className="rounded-lg border border-blue-200 bg-blue-50/60 p-3">
                <p className="font-bold text-blue-900">
                  Model Structure Template (Replace brackets with your own verified facts — never fabricate awards):
                </p>
                <p className="mt-1 text-blue-950 leading-relaxed">{latestFeedback.modelTemplate}</p>
              </div>
              <div className="pt-1">
                <button
                  type="button"
                  onClick={nextQuestion}
                  className="rounded-xl bg-slate-900 px-4 py-2 font-semibold text-white hover:bg-blue-700"
                >
                  {qIdx + 1 < questions.length ? 'Next Question →' : 'View Session Summary'}
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {/* Session Completed Summary */}
      {sessionDone && (
        <section className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              <h2 className="font-display text-lg font-bold text-slate-900">
                Session Saved — {roleTitle}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                setQuestions([]);
                setEvaluations([]);
                setLatestFeedback(null);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Practice Again
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="rounded-xl border border-slate-200 bg-white p-3.5">
              <p className="text-slate-500">Average Score</p>
              <p className="font-mono-tabular text-2xl font-bold text-blue-600">
                {(evaluations.reduce((a, b) => a + b.score, 0) / evaluations.length).toFixed(1)} / 10
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-3.5">
              <p className="text-slate-500">Average Speaking Pace</p>
              <p className="font-mono-tabular text-2xl font-bold text-slate-900">
                {Math.round(evaluations.reduce((a, b) => a + b.delivery.wpm, 0) / evaluations.length)} WPM
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-3.5">
              <p className="text-slate-500">Total Filler Words</p>
              <p className="font-mono-tabular text-2xl font-bold text-emerald-700">
                {evaluations.reduce((a, b) => a + b.delivery.fillerCount, 0)}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Session History */}
      {osState.interviewSessions.length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
          <h2 className="font-display text-base font-bold text-slate-900">
            Recent Interview History ({osState.interviewSessions.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            {osState.interviewSessions.slice(0, 4).map((s) => (
              <div key={s.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 flex items-center justify-between gap-3">
                <div>
                  <p className="font-semibold text-slate-900">{s.roleTitle}</p>
                  <p className="text-[11px] text-slate-500">
                    {new Date(s.completedAt).toLocaleDateString()} · {s.averageWpm} WPM · {s.totalFillers} fillers
                  </p>
                </div>
                <span className="font-mono-tabular rounded-full bg-blue-50 border border-blue-200 px-2.5 py-1 font-bold text-blue-700">
                  {s.averageScore.toFixed(1)}/10
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
