import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Flame,
  Gamepad2,
  Rocket,
  RotateCcw,
  Sparkles,
  Swords,
  Timer,
  Trophy,
  Zap,
} from 'lucide-react';
import { CAREER_UNIVERSE } from '../data/careerUniverse';
import type {
  CareerOSState,
  CareerProgressState,
  CareerReport,
  FunProgressState,
  LanguageCode,
} from '../types/career';
import {
  computeCareerArchetype,
  generateWhatIfCombo,
  SKILL_BLITZ_QUESTIONS,
  WHAT_IF_DOMAINS,
} from '../utils/funEngines';
import { t } from '../utils/i18n';

interface CareerArcadeViewProps {
  language: LanguageCode;
  report: CareerReport | null;
  progress: CareerProgressState;
  osState: CareerOSState;
  funState: FunProgressState;
  totalXp: number;
  initialBattleCareerId?: string | null;
  onCompleteBlitz: (score: number, correctCount: number) => void;
  onRecordBattle: (names: string[]) => void;
  onRecordWhatIf: (hybridTitle: string) => void;
}

type ArcadeTab = 'battle' | 'blitz' | 'dna' | 'whatif';

export function CareerArcadeView({
  language,
  report,
  progress,
  osState,
  funState,
  totalXp,
  initialBattleCareerId,
  onCompleteBlitz,
  onRecordBattle,
  onRecordWhatIf,
}: CareerArcadeViewProps) {
  const [tab, setTab] = useState<ArcadeTab>('battle');

  // --- Skill Battle State (Compare 2 or 3 careers) ---
  const [fighterIds, setFighterIds] = useState<string[]>(() => {
    const first = initialBattleCareerId || 'software-ai-engineer';
    const second = first === 'doctor' ? 'astronaut' : 'doctor';
    return [first, second, 'architect'];
  });

  useEffect(() => {
    if (initialBattleCareerId) {
      setTab('battle');
      setFighterIds((prev) => {
        if (prev.includes(initialBattleCareerId)) return prev;
        return [initialBattleCareerId, prev[0] ?? 'doctor', prev[1] ?? 'architect'].slice(0, prev.length);
      });
    }
  }, [initialBattleCareerId]);

  const fighters = useMemo(
    () =>
      fighterIds
        .map((id) => CAREER_UNIVERSE.find((c) => c.id === id))
        .filter((c): c is NonNullable<typeof c> => Boolean(c)),
    [fighterIds]
  );

  const battleWinners = useMemo(() => {
    if (fighters.length < 2) return null;
    const bySalary = [...fighters].sort((a, b) => b.salaryScore - a.salaryScore)[0];
    const byDemand = [...fighters].sort((a, b) => b.demandScore - a.demandScore)[0];
    const byBalance = [...fighters].sort((a, b) => b.workLifeScore - a.workLifeScore)[0];
    const byDifficulty = [...fighters].sort((a, b) => b.difficulty - a.difficulty)[0];
    return { bySalary, byDemand, byBalance, byDifficulty };
  }, [fighters]);

  // --- 60-Second Skill Blitz State ---
  const [blitzActive, setBlitzActive] = useState(false);
  const [blitzFinished, setBlitzFinished] = useState(false);
  const [blitzSeconds, setBlitzSeconds] = useState(60);
  const [blitzIndex, setBlitzIndex] = useState(0);
  const [blitzScore, setBlitzScore] = useState(0);
  const [blitzCorrect, setBlitzCorrect] = useState(0);
  const [blitzCombo, setBlitzCombo] = useState(0);
  const [blitzFeedback, setBlitzFeedback] = useState<{ correct: boolean; text: string } | null>(null);

  useEffect(() => {
    if (!blitzActive) return;
    const timer = window.setInterval(() => {
      setBlitzSeconds((prev) => {
        if (prev <= 1) {
          setBlitzActive(false);
          setBlitzFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [blitzActive]);

  useEffect(() => {
    if (blitzFinished) {
      onCompleteBlitz(blitzScore, blitzCorrect);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [blitzFinished]);

  const startBlitz = () => {
    setBlitzActive(true);
    setBlitzFinished(false);
    setBlitzSeconds(60);
    setBlitzIndex(0);
    setBlitzScore(0);
    setBlitzCorrect(0);
    setBlitzCombo(0);
    setBlitzFeedback(null);
  };

  const handleBlitzAnswer = (optionIdx: number) => {
    if (!blitzActive) return;
    const q = SKILL_BLITZ_QUESTIONS[blitzIndex % SKILL_BLITZ_QUESTIONS.length];
    const isRight = optionIdx === q.correctIndex;
    if (isRight) {
      const nextCombo = blitzCombo + 1;
      const multiplier = nextCombo >= 4 ? 3 : nextCombo >= 2 ? 2 : 1;
      setBlitzCombo(nextCombo);
      setBlitzCorrect((c) => c + 1);
      setBlitzScore((s) => s + 20 * multiplier);
      setBlitzFeedback({ correct: true, text: `+${20 * multiplier} pts (${multiplier}x Combo)! ${q.explanation}` });
    } else {
      setBlitzCombo(0);
      setBlitzFeedback({ correct: false, text: `Correct: ${q.options[q.correctIndex]}. ${q.explanation}` });
    }
    setBlitzIndex((i) => i + 1);
  };

  // --- Career DNA Archetype Card ---
  const dnaCard = useMemo(
    () => computeCareerArchetype(report, progress, osState, totalXp),
    [report, progress, osState, totalXp]
  );
  const [copiedDna, setCopiedDna] = useState(false);

  const handleDownloadDnaSvg = () => {
    const userName = report?.intakeSnapshot.name || 'PRISM Explorer';
    const role = report?.careerPaths[0]?.title || 'Career Architect';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="520" height="700" viewBox="0 0 520 700">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#1e1b4b"/>
      <stop offset="50%" stop-color="#4c1d95"/>
      <stop offset="100%" stop-color="#0f766e"/>
    </linearGradient>
  </defs>
  <rect width="520" height="700" rx="28" fill="url(#bg)"/>
  <rect x="18" y="18" width="484" height="664" rx="22" fill="none" stroke="rgba(255,255,255,0.35)" stroke-width="2"/>
  <text x="40" y="64" fill="#fde047" font-family="sans-serif" font-size="14" font-weight="700">${dnaCard.rarity} · ${dnaCard.codeName}</text>
  <text x="480" y="68" text-anchor="end" fill="#ffffff" font-family="sans-serif" font-size="28" font-weight="800">PWR ${dnaCard.overallPower}</text>
  <text x="40" y="128" fill="#ffffff" font-family="sans-serif" font-size="30" font-weight="800">${dnaCard.archetypeName}</text>
  <text x="40" y="160" fill="#cbd5e1" font-family="sans-serif" font-size="16">${userName} · ${role}</text>
  <text x="40" y="216" fill="#e2e8f0" font-family="sans-serif" font-size="14">SUPERPOWER:</text>
  <text x="40" y="242" fill="#ffffff" font-family="sans-serif" font-size="15">${dnaCard.superpower.slice(0, 60)}</text>
  <text x="40" y="315" fill="#7dd3fc" font-family="sans-serif" font-size="16" font-weight="700">LOGIC: ${dnaCard.stats.logic}   ·   CREATIVITY: ${dnaCard.stats.creativity}</text>
  <text x="40" y="355" fill="#a7f3d0" font-family="sans-serif" font-size="16" font-weight="700">EXECUTION: ${dnaCard.stats.execution}   ·   COMM: ${dnaCard.stats.communication}</text>
  <text x="40" y="395" fill="#f9a8d4" font-family="sans-serif" font-size="16" font-weight="700">PROOF SCORE: ${dnaCard.stats.proof}   ·   TOTAL XP: ${totalXp}</text>
  <text x="40" y="630" fill="#94a3b8" font-family="sans-serif" font-size="13">"${dnaCard.signatureQuote}"</text>
  <text x="40" y="660" fill="#38bdf8" font-family="sans-serif" font-size="12" font-weight="700">PRISM CareerOS v3.0 · Verified Career DNA Card</text>
</svg>`;
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `PRISM-Career-DNA-${dnaCard.codeName}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // --- Career What-If Combo Time Machine ---
  const [domainA, setDomainA] = useState<string>(WHAT_IF_DOMAINS[0]);
  const [domainB, setDomainB] = useState<string>(WHAT_IF_DOMAINS[1]);
  const [workMode, setWorkMode] = useState<'india-metro' | 'global-remote' | 'startup-equity'>('india-metro');
  const [yearsAhead, setYearsAhead] = useState(5);

  const whatIfResult = useMemo(
    () => generateWhatIfCombo(domainA, domainB, workMode, yearsAhead),
    [domainA, domainB, workMode, yearsAhead]
  );

  const currentQ = SKILL_BLITZ_QUESTIONS[blitzIndex % SKILL_BLITZ_QUESTIONS.length];

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Arcade Header */}
      <section className="prism-hero-card rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-50 border border-purple-200 px-2.5 py-0.5 text-xs font-semibold text-purple-700">
              <Gamepad2 className="h-3.5 w-3.5" aria-hidden="true" />
              Interactive Fun Lab · Best Blitz: {funState.blitzBestScore} pts
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              {t(language, 'arcade.title')}
            </h1>
            <p className="text-sm text-slate-600">{t(language, 'arcade.subtitle')}</p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'battle', label: 'Skill Battle', icon: Swords },
                { id: 'blitz', label: '60s Skill Blitz', icon: Zap },
                { id: 'dna', label: 'Career DNA Card', icon: Sparkles },
                { id: 'whatif', label: 'What-If Machine', icon: Rocket },
              ] as { id: ArcadeTab; label: string; icon: typeof Swords }[]
            ).map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                    tab === item.id
                      ? 'prism-cta text-white'
                      : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-300'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* TAB 1: SKILL BATTLE — Side-by-Side Career Comparator */}
      {tab === 'battle' && (
        <section className="space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Skill Battle: Head-to-Head Career Comparator
                </h2>
                <p className="text-xs text-slate-500">
                  Compare 2 or 3 careers side by side on salary range, difficulty, demand, and work-life balance.
                </p>
              </div>
              <div className="flex items-center gap-2">
                {fighterIds.length < 3 ? (
                  <button
                    type="button"
                    onClick={() => {
                      const next = CAREER_UNIVERSE.find((c) => !fighterIds.includes(c.id))?.id ?? 'police-ips';
                      setFighterIds((p) => [...p, next]);
                    }}
                    className="rounded-xl border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700"
                  >
                    + Add 3rd Career
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setFighterIds((p) => p.slice(0, 2))}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700"
                  >
                    Compare 2 Only
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onRecordBattle(fighters.map((f) => f.title))}
                  className="prism-cta rounded-xl px-3.5 py-1.5 text-xs font-bold text-white"
                >
                  Save Battle (+25 XP)
                </button>
              </div>
            </div>

            {/* Fighter Pickers */}
            <div className={`grid grid-cols-1 ${fighterIds.length === 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'} gap-4`}>
              {fighterIds.map((fid, idx) => (
                <div key={idx} className="space-y-1">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Contender #{idx + 1}
                  </label>
                  <select
                    value={fid}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFighterIds((prev) => prev.map((x, i) => (i === idx ? val : x)));
                    }}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900"
                  >
                    {CAREER_UNIVERSE.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title} ({c.sector})
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </div>

          {/* Battle Arena Cards */}
          <div className={`grid grid-cols-1 ${fighters.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-2'} gap-4`}>
            {fighters.map((c) => (
              <div
                key={c.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4"
              >
                <div className="space-y-1">
                  <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[10px] font-bold text-blue-700">
                    {c.sector}
                  </span>
                  <h3 className="font-display text-lg font-bold text-slate-900">{c.title}</h3>
                  <p className="text-xs text-slate-500">{c.studyYears}</p>
                </div>

                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-xs font-semibold">
                      <span>Salary Ceiling Power</span>
                      <span className="font-mono-tabular text-emerald-700">{c.salaryScore}/100</span>
                    </div>
                    <div className="mt-1 h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div className="h-full rounded-full bg-emerald-500" style={{ width: `${c.salaryScore}%` }} />
                    </div>
                    <p className="mt-1 text-[11px] text-slate-500">
                      {c.salaryEntry} → <strong className="text-slate-800">{c.salarySenior}</strong>
                    </p>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-semibold">
                      <span>Market Demand</span>
                      <span className="font-mono-tabular text-blue-700">{c.demandScore}%</span>
                    </div>
                    <div className="mt-1 h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div className="h-full rounded-full bg-blue-600" style={{ width: `${c.demandScore}%` }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-semibold">
                      <span>Entry &amp; Mastery Difficulty</span>
                      <span className="font-mono-tabular text-rose-700">{c.difficulty}/10</span>
                    </div>
                    <div className="mt-1 h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div className="h-full rounded-full bg-rose-500" style={{ width: `${c.difficulty * 10}%` }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-semibold">
                      <span>Work-Life Rhythm</span>
                      <span className="font-mono-tabular text-amber-700">{c.workLifeScore}/10</span>
                    </div>
                    <div className="mt-1 h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div className="h-full rounded-full bg-amber-500" style={{ width: `${c.workLifeScore * 10}%` }} />
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 space-y-1.5">
                  <p className="text-[10px] font-bold uppercase text-slate-500">Key Subjects &amp; Top Exam</p>
                  <div className="flex flex-wrap gap-1">
                    {c.subjects.map((s) => (
                      <span key={s} className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700">
                        {s}
                      </span>
                    ))}
                  </div>
                  <p className="text-[11px] text-slate-600">
                    Gateway: <strong>{c.entranceExams[0]}</strong>
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Winner Summary Strip */}
          {battleWinners && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="flex items-center gap-2">
                <Trophy className="h-4 w-4 text-amber-600 shrink-0" />
                <div className="text-xs">
                  <p className="text-[10px] uppercase font-bold text-amber-800">Top Salary Ceiling</p>
                  <p className="font-bold text-slate-900">{battleWinners.bySalary.title}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Flame className="h-4 w-4 text-rose-600 shrink-0" />
                <div className="text-xs">
                  <p className="text-[10px] uppercase font-bold text-amber-800">Highest Demand</p>
                  <p className="font-bold text-slate-900">{battleWinners.byDemand.title}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-emerald-600 shrink-0" />
                <div className="text-xs">
                  <p className="text-[10px] uppercase font-bold text-amber-800">Best Work-Life</p>
                  <p className="font-bold text-slate-900">{battleWinners.byBalance.title}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Swords className="h-4 w-4 text-indigo-600 shrink-0" />
                <div className="text-xs">
                  <p className="text-[10px] uppercase font-bold text-amber-800">Toughest Challenge</p>
                  <p className="font-bold text-slate-900">{battleWinners.byDifficulty.title}</p>
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {/* TAB 2: 60-SECOND DAILY SKILL BLITZ */}
      {tab === 'blitz' && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5 max-w-3xl mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900">
                60-Second Daily Skill Blitz
              </h2>
              <p className="text-xs text-slate-500">
                Chain right answers across Science, Tech, Medicine, Finance &amp; Civics for up to 3x Combo multipliers!
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-xl bg-amber-50 border border-amber-200 px-3 py-1.5 font-mono-tabular text-xs font-bold text-amber-800">
                <Trophy className="h-3.5 w-3.5" />
                Score: {blitzScore}
              </span>
              <span className="inline-flex items-center gap-1 rounded-xl bg-blue-50 border border-blue-200 px-3 py-1.5 font-mono-tabular text-xs font-bold text-blue-700">
                <Timer className="h-3.5 w-3.5" />
                {blitzSeconds}s
              </span>
            </div>
          </div>

          {!blitzActive && !blitzFinished && (
            <div className="py-8 text-center space-y-4">
              <div className="prism-cta mx-auto flex h-16 w-16 items-center justify-center rounded-2xl text-white shadow-xl">
                <Zap className="h-8 w-8" />
              </div>
              <div className="space-y-1">
                <h3 className="font-display text-xl font-bold text-slate-900">Ready for a 60-Second Sprint?</h3>
                <p className="text-xs text-slate-600 max-w-md mx-auto">
                  Every correct streak activates 2x and 3x multipliers. Finish a round to earn Career XP and unlock the Blitz Sprinter badge!
                </p>
              </div>
              <button
                type="button"
                onClick={startBlitz}
                className="prism-cta inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold text-white"
              >
                <Zap className="h-4 w-4" />
                Start 60s Skill Blitz
              </button>
            </div>
          )}

          {blitzActive && (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs">
                <span className="rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 font-bold text-indigo-700">
                  {currentQ.domain}
                </span>
                {blitzCombo >= 2 && (
                  <span className="rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 font-bold text-amber-800">
                    {blitzCombo} Streak · {blitzCombo >= 4 ? '3x' : '2x'} Combo!
                  </span>
                )}
              </div>

              <h3 className="font-display text-lg font-bold text-slate-900 leading-snug">
                {currentQ.question}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {currentQ.options.map((opt, idx) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleBlitzAnswer(idx)}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-left text-xs font-semibold text-slate-900 hover:border-blue-500 hover:bg-blue-50 transition-all"
                  >
                    <span className="mr-2 font-mono-tabular font-bold text-blue-600">
                      {String.fromCharCode(65 + idx)}.
                    </span>
                    {opt}
                  </button>
                ))}
              </div>

              {blitzFeedback && (
                <div
                  className={`rounded-xl border px-4 py-2.5 text-xs font-semibold ${
                    blitzFeedback.correct
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                      : 'border-rose-200 bg-rose-50 text-rose-800'
                  }`}
                >
                  {blitzFeedback.text}
                </div>
              )}
            </div>
          )}

          {blitzFinished && (
            <div className="py-6 text-center space-y-4">
              <div className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700">
                <Trophy className="h-8 w-8" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">Sprint Complete!</p>
                <h3 className="font-display text-3xl font-extrabold text-slate-900 mt-1">
                  {blitzScore} Points · {blitzCorrect} Correct
                </h3>
                <p className="text-xs text-slate-600 mt-1">
                  +{Math.max(20, Math.round(blitzScore / 3))} Career XP added to your profile &amp; saved to History!
                </p>
              </div>
              <button
                type="button"
                onClick={startBlitz}
                className="prism-cta inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Play Again &amp; Beat {Math.max(funState.blitzBestScore, blitzScore)}
              </button>
            </div>
          )}
        </section>
      )}

      {/* TAB 3: COLLECTIBLE CAREER DNA ARCHETYPE CARD */}
      {tab === 'dna' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5">
            <div
              className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${dnaCard.elementColor} p-6 text-white shadow-2xl border border-white/25 space-y-5`}
            >
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-white/20 px-3 py-1 text-[10px] font-extrabold uppercase tracking-widest backdrop-blur-md">
                  {dnaCard.rarity} · {dnaCard.codeName}
                </span>
                <div className="text-right">
                  <div className="font-mono-tabular text-3xl font-black leading-none">
                    {dnaCard.overallPower}
                  </div>
                  <div className="text-[10px] uppercase tracking-wider opacity-80">Power</div>
                </div>
              </div>

              <div className="space-y-1">
                <p className="text-xs uppercase tracking-wider opacity-80">
                  {report?.intakeSnapshot.name || 'PRISM Explorer'}
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold leading-tight">
                  {dnaCard.archetypeName}
                </h2>
                <p className="text-xs opacity-90">
                  Target Track: {report?.careerPaths[0]?.title ?? 'Career Pioneer'}
                </p>
              </div>

              <div className="rounded-2xl bg-black/25 p-3.5 backdrop-blur-md space-y-1">
                <p className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                  Signature Superpower
                </p>
                <p className="text-xs leading-relaxed">{dnaCard.superpower}</p>
              </div>

              <div className="space-y-2">
                {(
                  [
                    { label: 'Logic', value: dnaCard.stats.logic },
                    { label: 'Creativity', value: dnaCard.stats.creativity },
                    { label: 'Execution', value: dnaCard.stats.execution },
                    { label: 'Communication', value: dnaCard.stats.communication },
                    { label: 'Verified Proof', value: dnaCard.stats.proof },
                  ] as const
                ).map((stat) => (
                  <div key={stat.label} className="space-y-0.5">
                    <div className="flex justify-between text-[11px] font-bold">
                      <span>{stat.label}</span>
                      <span className="font-mono-tabular">{stat.value}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/20 overflow-hidden">
                      <div className="h-full rounded-full bg-white" style={{ width: `${stat.value}%` }} />
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t border-white/20 flex items-center justify-between text-[11px] opacity-90">
                <span>&ldquo;{dnaCard.signatureQuote}&rdquo;</span>
                <span className="font-mono-tabular font-bold shrink-0 ml-2">{totalXp} XP</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
            <h3 className="font-display text-xl font-bold text-slate-900">
              Collectible Career DNA Trading Card
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Your Career DNA Card dynamically evolves as you complete roadmap tasks, verify GitHub proofs, roast your resume, and crush Skill Blitz rounds. Reach Power 82+ to unlock the <strong>LEGENDARY</strong> holographic tier!
            </p>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleDownloadDnaSvg}
                className="prism-cta inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold text-white"
              >
                <Download className="h-4 w-4" />
                Download Collectible Card (.SVG)
              </button>
              <button
                type="button"
                onClick={() => {
                  const text = `My PRISM CareerOS DNA Card: ${dnaCard.archetypeName} (${dnaCard.rarity} · Power ${dnaCard.overallPower}/99 | ${totalXp} XP) — "${dnaCard.signatureQuote}"`;
                  void navigator.clipboard?.writeText(text);
                  setCopiedDna(true);
                  window.setTimeout(() => setCopiedDna(false), 2000);
                }}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-800 hover:border-blue-300"
              >
                {copiedDna ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                {copiedDna ? 'Copied Share Caption!' : 'Copy Share Caption'}
              </button>
            </div>
          </div>
        </section>
      )}

      {/* TAB 4: CAREER WHAT-IF COMBO TIME MACHINE */}
      {tab === 'whatif' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Mix Two Worlds &amp; Time-Travel
            </h2>
            <p className="text-xs text-slate-500">
              Combine any two unexpected passions to invent a rare top-1% hybrid career track and preview your lifestyle timeline.
            </p>

            <div className="space-y-3">
              <div>
                <label className="text-[11px] font-bold uppercase text-slate-500">Domain A</label>
                <select
                  value={domainA}
                  onChange={(e) => setDomainA(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"
                >
                  {WHAT_IF_DOMAINS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase text-slate-500">Domain B</label>
                <select
                  value={domainB}
                  onChange={(e) => setDomainB(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"
                >
                  {WHAT_IF_DOMAINS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase text-slate-500">Career Arena</label>
                <div className="mt-1 grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: 'india-metro', label: 'India Hub' },
                      { id: 'global-remote', label: 'Global Remote' },
                      { id: 'startup-equity', label: 'Startup Equity' },
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setWorkMode(m.id)}
                      className={`rounded-xl py-2 text-[11px] font-bold ${
                        workMode === m.id
                          ? 'prism-cta text-white'
                          : 'border border-slate-200 bg-slate-50 text-slate-700'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs font-bold">
                  <span>Time Machine Horizon</span>
                  <span className="font-mono-tabular text-blue-600">Year +{yearsAhead}</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={yearsAhead}
                  onChange={(e) => setYearsAhead(Number(e.target.value))}
                  className="mt-1 w-full accent-blue-600"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => onRecordWhatIf(whatIfResult.hybridTitle)}
              className="prism-cta w-full rounded-xl py-2.5 text-xs font-bold text-white"
            >
              Bookmark Hybrid Track (+20 XP)
            </button>
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1 rounded-full bg-purple-50 border border-purple-200 px-3 py-0.5 text-[10px] font-extrabold text-purple-700">
                {whatIfResult.rarityLabel}
              </span>
              <h3 className="font-display text-2xl font-extrabold text-slate-900">
                {whatIfResult.hybridTitle}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">{whatIfResult.tagline}</p>
            </div>

            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
              <p className="text-[10px] font-bold uppercase text-emerald-800">
                Projected Year +{yearsAhead} Compensation
              </p>
              <p className="mt-1 font-display text-xl font-extrabold text-emerald-900">
                {whatIfResult.projectedSalaryRange}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-1">
                <p className="font-bold text-blue-700">Year 1</p>
                <p className="text-slate-600">{whatIfResult.year1Milestone}</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-1">
                <p className="font-bold text-purple-700">Year 3</p>
                <p className="text-slate-600">{whatIfResult.year3Milestone}</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-1">
                <p className="font-bold text-emerald-700">Year 5+</p>
                <p className="text-slate-600">{whatIfResult.year5Milestone}</p>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold text-slate-900">Starter Hybrid Portfolio Ideas</p>
              <ul className="list-disc pl-4 text-xs text-slate-600 space-y-1">
                {whatIfResult.starterProjects.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
