import React, { useState } from 'react';
import { ArrowRight, Plus, RotateCcw, Search, X } from 'lucide-react';
import type { CareerIntake, EducationStage } from '../types/career';

interface IntakeScreenProps {
  initialIntake: CareerIntake;
  onSubmitIntake: (intake: CareerIntake) => void;
  isSubmitting?: boolean;
}

const EDUCATION_STAGES: { value: EducationStage; label: string; detail: string }[] = [
  { value: 'high-school', label: 'High School', detail: 'Exploring foundational paths' },
  { value: 'undergraduate', label: 'Undergraduate', detail: 'Building projects & internships' },
  { value: 'graduate', label: 'Graduate', detail: 'Specializing or pivoting research' },
  { value: 'bootcamp-or-self-taught', label: 'Self-Taught / Bootcamp', detail: 'Portfolio-first career entry' },
  { value: 'early-career-professional', label: 'Early Career', detail: '1–3 years work experience' },
  { value: 'career-switcher', label: 'Career Switcher', detail: 'Transitioning from another field' },
];

const SUGGESTED_SKILLS = [
  'Python',
  'JavaScript',
  'TypeScript',
  'SQL',
  'React',
  'Data Analysis',
  'Figma',
  'Git',
  'Excel',
  'Cloud Basics',
  'Technical Writing',
  'Statistics',
];

const SUGGESTED_INTERESTS = [
  'Applied AI & LLMs',
  'Product Engineering',
  'Data & Analytics',
  'Developer Tools',
  'FinTech',
  'Cybersecurity',
  'UX & Design Systems',
  'Cloud Infrastructure',
  'Climate Tech',
  'Product Strategy',
];

const HOUR_PRESETS = [5, 10, 15, 25];

export const SAMPLE_PRESETS: { label: string; intake: CareerIntake }[] = [
  {
    label: 'CS Undergrad',
    intake: {
      name: 'Aarav Mehta',
      currentSkills: ['Python', 'JavaScript', 'SQL', 'Git'],
      interests: ['Applied AI & LLMs', 'Developer Tools', 'Cloud Infrastructure'],
      educationStage: 'undergraduate',
      weeklyHoursAvailable: 14,
      targetLocation: 'Bengaluru, India',
      careerGoalNote: 'Targeting high-growth product engineering or AI systems internships before graduation.',
    },
  },
  {
    label: 'Data Curious Analyst',
    intake: {
      name: 'Priya Nair',
      currentSkills: ['Excel', 'SQL', 'Technical Writing', 'Statistics'],
      interests: ['Data & Analytics', 'FinTech', 'Product Strategy'],
      educationStage: 'early-career-professional',
      weeklyHoursAvailable: 10,
      targetLocation: 'Mumbai / Hybrid',
      careerGoalNote: 'Moving from operations reporting into analytics engineering or product analytics.',
    },
  },
  {
    label: 'Self-Taught Builder',
    intake: {
      name: 'Rohan Kulkarni',
      currentSkills: ['React', 'TypeScript', 'Figma', 'Git'],
      interests: ['Product Engineering', 'UX & Design Systems', 'Climate Tech'],
      educationStage: 'bootcamp-or-self-taught',
      weeklyHoursAvailable: 20,
      targetLocation: 'Remote',
      careerGoalNote: 'Looking for roles that bridge design systems and frontend architecture.',
    },
  },
];

function parseDelimitedTokens(raw: string, existing: string[], maxCount: number): {
  next: string[];
  addedCount: number;
  rejectedCount: number;
} {
  const parts = raw
    .split(/[,;\n]+/)
    .map((p) => p.replace(/\s+/g, ' ').trim().slice(0, 60))
    .filter(Boolean);

  if (parts.length === 0) {
    return { next: existing, addedCount: 0, rejectedCount: 0 };
  }

  const next = [...existing];
  const seen = new Set(existing.map((item) => item.toLowerCase()));
  let addedCount = 0;
  let rejectedCount = 0;

  for (const part of parts) {
    if (!/[a-zA-Z0-9]/.test(part)) {
      rejectedCount++;
      continue;
    }
    if (next.length >= maxCount) break;
    const key = part.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      next.push(part);
      addedCount++;
    }
  }

  return { next, addedCount, rejectedCount };
}

export const IntakeScreen: React.FC<IntakeScreenProps> = ({
  initialIntake,
  onSubmitIntake,
  isSubmitting = false,
}) => {
  const [intake, setIntake] = useState<CareerIntake>(initialIntake);
  const [skillInput, setSkillInput] = useState('');
  const [interestInput, setInterestInput] = useState('');
  const [skillError, setSkillError] = useState<string | null>(null);
  const [interestError, setInterestError] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  const ninetyDayHourBudget = intake.weeklyHoursAvailable * 13;

  const addSkillsFromInput = (rawSkill: string) => {
    const { next, addedCount, rejectedCount } = parseDelimitedTokens(
      rawSkill,
      intake.currentSkills,
      30
    );
    if (rejectedCount > 0 && addedCount === 0) {
      setSkillError('Enter recognizable skill names (letters or numbers, e.g., Python, SQL, Figma).');
      return;
    }
    setIntake((prev) => ({ ...prev, currentSkills: next }));
    setSkillInput('');
    setSkillError(null);
    setValidationError(null);
  };

  const removeSkill = (skillToRemove: string) => {
    setIntake((prev) => ({
      ...prev,
      currentSkills: prev.currentSkills.filter((s) => s !== skillToRemove),
    }));
  };

  const toggleSuggestedSkill = (skill: string) => {
    const exists = intake.currentSkills.some(
      (s) => s.toLowerCase() === skill.toLowerCase()
    );
    if (exists) {
      removeSkill(skill);
    } else {
      setIntake((prev) => ({
        ...prev,
        currentSkills: [...prev.currentSkills, skill].slice(0, 30),
      }));
      setSkillError(null);
      setValidationError(null);
    }
  };

  const addInterestsFromInput = (rawInterest: string) => {
    const { next, addedCount, rejectedCount } = parseDelimitedTokens(
      rawInterest,
      intake.interests,
      20
    );
    if (rejectedCount > 0 && addedCount === 0) {
      setInterestError('Enter recognizable domain or role interests (e.g., FinTech, Robotics).');
      return;
    }
    setIntake((prev) => ({ ...prev, interests: next }));
    setInterestInput('');
    setInterestError(null);
    setValidationError(null);
  };

  const removeInterest = (interestToRemove: string) => {
    setIntake((prev) => ({
      ...prev,
      interests: prev.interests.filter((i) => i !== interestToRemove),
    }));
  };

  const toggleSuggestedInterest = (interest: string) => {
    const exists = intake.interests.some(
      (i) => i.toLowerCase() === interest.toLowerCase()
    );
    if (exists) {
      removeInterest(interest);
    } else {
      setIntake((prev) => ({
        ...prev,
        interests: [...prev.interests, interest].slice(0, 20),
      }));
      setInterestError(null);
      setValidationError(null);
    }
  };

  const handleReset = () => {
    setIntake({
      name: '',
      currentSkills: [],
      interests: [],
      educationStage: 'undergraduate',
      weeklyHoursAvailable: 10,
      targetLocation: '',
      careerGoalNote: '',
    });
    setSkillInput('');
    setInterestInput('');
    setSkillError(null);
    setInterestError(null);
    setValidationError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Auto-commit any pending text typed in skill/interest inputs so users aren't blocked
    // if they forgot to hit Enter before clicking Run Career Analysis.
    let finalSkills = intake.currentSkills;
    let finalInterests = intake.interests;

    if (skillInput.trim()) {
      const parsed = parseDelimitedTokens(skillInput, finalSkills, 30);
      if (parsed.rejectedCount > 0 && parsed.addedCount === 0 && finalSkills.length === 0) {
        setSkillError('Enter recognizable skill names (e.g., Python, SQL, Communication).');
        return;
      }
      finalSkills = parsed.next;
      setSkillInput('');
    }

    if (interestInput.trim()) {
      const parsed = parseDelimitedTokens(interestInput, finalInterests, 20);
      if (parsed.rejectedCount > 0 && parsed.addedCount === 0 && finalInterests.length === 0) {
        setInterestError('Enter recognizable domains or interests (e.g., Applied AI, FinTech).');
        return;
      }
      finalInterests = parsed.next;
      setInterestInput('');
    }

    if (finalSkills.length === 0) {
      setSkillError('Add at least one current skill so PRISM can calibrate your starting baseline.');
      setValidationError('Please add at least one current skill above.');
      return;
    }

    if (finalInterests.length === 0) {
      setInterestError('Select or enter at least one area of interest to explore.');
      setValidationError('Please add at least one interest above.');
      return;
    }

    const clampedHours = Math.max(
      2,
      Math.min(40, Math.round(Number(intake.weeklyHoursAvailable) || 10))
    );

    const sanitizedIntake: CareerIntake = {
      ...intake,
      currentSkills: finalSkills,
      interests: finalInterests,
      weeklyHoursAvailable: clampedHours,
      name: intake.name?.trim().slice(0, 80) || undefined,
      targetLocation: intake.targetLocation?.trim().slice(0, 80) || undefined,
      careerGoalNote: intake.careerGoalNote?.trim().slice(0, 300) || undefined,
    };

    setIntake(sanitizedIntake);
    setSkillError(null);
    setInterestError(null);
    setValidationError(null);
    onSubmitIntake(sanitizedIntake);
  };

  const selectedStageMeta = EDUCATION_STAGES.find(
    (s) => s.value === intake.educationStage
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:py-12">
      {/* Page Header */}
      <div className="mb-8 flex flex-col gap-6 border-b border-slate-200 pb-8 lg:mb-10 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="mb-2 text-xs font-medium tracking-wide text-slate-500">
            Quick Intake · Grounded Career Mapping
          </p>
          <h1
            className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl"
            style={{ textWrap: 'balance' }}
          >
            Turn career confusion into a market-backed 90-day plan.
          </h1>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            Share what you already know, what pulls your curiosity, and your weekly study
            hours. PRISM pairs your profile with live hiring demand signals.
          </p>
        </div>

        {/* Quick Preset Profiles */}
        <div className="flex flex-col items-start gap-2 lg:items-end">
          <span className="text-xs font-medium text-slate-500">
            Try a sample profile
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {SAMPLE_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setIntake(preset.intake);
                  setSkillError(null);
                  setInterestError(null);
                  setValidationError(null);
                }}
                className="min-h-[44px] sm:min-h-[38px] rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 whitespace-nowrap shrink-0"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Two-Column Workspace */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10 lg:items-start">
        {/* Left Column: Intake Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-8 rounded-xl border border-slate-200 bg-white p-5 sm:p-8 lg:col-span-7"
          noValidate
        >
          {/* 01. Education & Career Stage */}
          <section aria-labelledby="stage-heading" className="space-y-3">
            <div className="flex items-baseline justify-between gap-4">
              <h2
                id="stage-heading"
                className="font-display text-lg font-semibold text-slate-900"
              >
                01. Current Education or Career Stage
              </h2>
              <span className="text-xs text-slate-500">Required</span>
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {EDUCATION_STAGES.map((stage) => {
                const isSelected = intake.educationStage === stage.value;
                return (
                  <button
                    key={stage.value}
                    type="button"
                    onClick={() =>
                      setIntake((prev) => ({ ...prev, educationStage: stage.value }))
                    }
                    aria-pressed={isSelected}
                    className={`flex min-h-[52px] flex-col items-start justify-center rounded-lg border px-4 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/70 text-slate-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <span className="text-sm font-semibold">{stage.label}</span>
                    <span className="text-xs text-slate-500">{stage.detail}</span>
                  </button>
                );
              })}
            </div>
          </section>

          <hr className="border-slate-100" />

          {/* 02. Current Skills */}
          <section aria-labelledby="skills-heading" className="space-y-3">
            <div className="flex items-baseline justify-between gap-4">
              <h2
                id="skills-heading"
                className="font-display text-lg font-semibold text-slate-900"
              >
                02. Current Skills & Tools
              </h2>
              <span className="font-mono-tabular text-xs text-slate-500">
                {intake.currentSkills.length}/30 selected
              </span>
            </div>
            <p className="text-sm text-slate-600">
              Type one or paste a comma-separated list (e.g., Python, SQL, Figma).
            </p>

            {/* Skill Input */}
            <div className="flex gap-2">
              <label htmlFor="skill-input" className="sr-only">
                Add a skill
              </label>
              <input
                id="skill-input"
                type="text"
                value={skillInput}
                onChange={(e) => {
                  setSkillInput(e.target.value);
                  if (skillError) setSkillError(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addSkillsFromInput(skillInput);
                  }
                }}
                placeholder="e.g., Python, SQL, Product Research"
                aria-invalid={Boolean(skillError)}
                className={`min-h-[44px] min-w-0 flex-1 rounded-lg border bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none ${
                  skillError
                    ? 'border-red-400 focus:border-red-600'
                    : 'border-slate-300 focus:border-blue-600'
                }`}
              />
              <button
                type="button"
                onClick={() => addSkillsFromInput(skillInput)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 whitespace-nowrap shrink-0"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add
              </button>
            </div>

            {skillError && (
              <p role="alert" className="text-xs font-medium text-red-700">
                {skillError}
              </p>
            )}

            {/* Active Skills */}
            {intake.currentSkills.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1" aria-label="Selected skills">
                {intake.currentSkills.map((skill) => (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => removeSkill(skill)}
                    aria-label={`Remove skill ${skill}`}
                    className="inline-flex min-h-[40px] sm:min-h-[34px] items-center gap-1.5 rounded-md border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-medium text-blue-900 transition-colors hover:bg-blue-100 whitespace-nowrap shrink-0"
                  >
                    <span>{skill}</span>
                    <X className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
                  </button>
                ))}
              </div>
            )}

            {/* Suggested Skills */}
            <div className="pt-1">
              <p className="mb-2 text-xs font-medium text-slate-500">
                Quick-add common skills
              </p>
              <div className="flex flex-wrap gap-1.5">
                {SUGGESTED_SKILLS.map((skill) => {
                  const active = intake.currentSkills.some(
                    (s) => s.toLowerCase() === skill.toLowerCase()
                  );
                  return (
                    <button
                      key={skill}
                      type="button"
                      onClick={() => toggleSuggestedSkill(skill)}
                      aria-pressed={active}
                      className={`min-h-[40px] sm:min-h-[34px] rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'border-slate-900 bg-slate-900 text-white'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
                      }`}
                    >
                      {active ? `✓ ${skill}` : `+ ${skill}`}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          <hr className="border-slate-100" />

          {/* 03. Interests */}
          <section aria-labelledby="interests-heading" className="space-y-3">
            <div className="flex items-baseline justify-between gap-4">
              <h2
                id="interests-heading"
                className="font-display text-lg font-semibold text-slate-900"
              >
                03. Interests & Problem Spaces
              </h2>
              <span className="font-mono-tabular text-xs text-slate-500">
                {intake.interests.length}/20 selected
              </span>
            </div>
            <p className="text-sm text-slate-600">
              Pick domains or industries you want to build in over the next year.
            </p>

            {/* Interest Input */}
            <div className="flex gap-2">
              <label htmlFor="interest-input" className="sr-only">
                Add an interest
              </label>
              <input
                id="interest-input"
                type="text"
                value={interestInput}
                onChange={(e) => {
                  setInterestInput(e.target.value);
                  if (interestError) setInterestError(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addInterestsFromInput(interestInput);
                  }
                }}
                placeholder="e.g., Robotics, Healthcare AI, FinTech"
                aria-invalid={Boolean(interestError)}
                className={`min-h-[44px] min-w-0 flex-1 rounded-lg border bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none ${
                  interestError
                    ? 'border-red-400 focus:border-red-600'
                    : 'border-slate-300 focus:border-blue-600'
                }`}
              />
              <button
                type="button"
                onClick={() => addInterestsFromInput(interestInput)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 whitespace-nowrap shrink-0"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add
              </button>
            </div>

            {interestError && (
              <p role="alert" className="text-xs font-medium text-red-700">
                {interestError}
              </p>
            )}

            {/* Active Interests */}
            {intake.interests.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1" aria-label="Selected interests">
                {intake.interests.map((interest) => (
                  <button
                    key={interest}
                    type="button"
                    onClick={() => removeInterest(interest)}
                    aria-label={`Remove interest ${interest}`}
                    className="inline-flex min-h-[40px] sm:min-h-[34px] items-center gap-1.5 rounded-md border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-medium text-blue-900 transition-colors hover:bg-blue-100 whitespace-nowrap shrink-0"
                  >
                    <span>{interest}</span>
                    <X className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
                  </button>
                ))}
              </div>
            )}

            {/* Suggested Interests */}
            <div className="pt-1">
              <p className="mb-2 text-xs font-medium text-slate-500">
                Quick-add focus areas
              </p>
              <div className="flex flex-wrap gap-1.5">
                {SUGGESTED_INTERESTS.map((interest) => {
                  const active = intake.interests.some(
                    (i) => i.toLowerCase() === interest.toLowerCase()
                  );
                  return (
                    <button
                      key={interest}
                      type="button"
                      onClick={() => toggleSuggestedInterest(interest)}
                      aria-pressed={active}
                      className={`min-h-[40px] sm:min-h-[34px] rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'border-slate-900 bg-slate-900 text-white'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
                      }`}
                    >
                      {active ? `✓ ${interest}` : `+ ${interest}`}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          <hr className="border-slate-100" />

          {/* 04. Weekly Bandwidth */}
          <section aria-labelledby="hours-heading" className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2
                id="hours-heading"
                className="font-display text-lg font-semibold text-slate-900"
              >
                04. Weekly Upskilling Time
              </h2>
              <span className="font-mono-tabular text-sm font-semibold text-blue-700">
                {intake.weeklyHoursAvailable} hrs / week
              </span>
            </div>

            <div className="space-y-3">
              <label htmlFor="weekly-hours-slider" className="sr-only">
                Weekly hours available to upskill
              </label>
              <input
                id="weekly-hours-slider"
                type="range"
                min={2}
                max={40}
                step={1}
                value={intake.weeklyHoursAvailable}
                onChange={(e) =>
                  setIntake((prev) => ({
                    ...prev,
                    weeklyHoursAvailable: Math.max(2, Math.min(40, Number(e.target.value) || 2)),
                  }))
                }
                className="h-2 w-full cursor-pointer accent-blue-600"
              />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  {HOUR_PRESETS.map((hrs) => (
                    <button
                      key={hrs}
                      type="button"
                      onClick={() =>
                        setIntake((prev) => ({ ...prev, weeklyHoursAvailable: hrs }))
                      }
                      className={`min-h-[40px] sm:min-h-[34px] rounded-md border px-3 py-1 font-mono-tabular text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        intake.weeklyHoursAvailable === hrs
                          ? 'border-blue-600 bg-blue-50 text-blue-800'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      {hrs}h/wk
                    </button>
                  ))}
                </div>
                <span className="font-mono-tabular text-xs text-slate-500">
                  ~{ninetyDayHourBudget} total hours over 90 days
                </span>
              </div>
            </div>
          </section>

          <hr className="border-slate-100" />

          {/* 05. Optional Context */}
          <section aria-labelledby="context-heading" className="space-y-4">
            <div className="flex items-baseline justify-between gap-4">
              <h2
                id="context-heading"
                className="font-display text-lg font-semibold text-slate-900"
              >
                05. Personalization & Market Scope
              </h2>
              <span className="text-xs text-slate-500">Optional</span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="candidate-name"
                  className="block text-xs font-medium text-slate-700"
                >
                  Display Name (for Career Card)
                </label>
                <input
                  id="candidate-name"
                  type="text"
                  maxLength={80}
                  value={intake.name ?? ''}
                  onChange={(e) =>
                    setIntake((prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder="e.g., Ananya Sharma"
                  className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="target-location"
                  className="block text-xs font-medium text-slate-700"
                >
                  Target Hiring Market
                </label>
                <input
                  id="target-location"
                  type="text"
                  maxLength={80}
                  value={intake.targetLocation ?? ''}
                  onChange={(e) =>
                    setIntake((prev) => ({ ...prev, targetLocation: e.target.value }))
                  }
                  placeholder="e.g., India, Bengaluru, Remote"
                  className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="goal-note"
                className="block text-xs font-medium text-slate-700"
              >
                Specific Goal or Constraint
              </label>
              <input
                id="goal-note"
                type="text"
                maxLength={300}
                value={intake.careerGoalNote ?? ''}
                onChange={(e) =>
                  setIntake((prev) => ({ ...prev, careerGoalNote: e.target.value }))
                }
                placeholder="e.g., Want an internship in 3 months or prefer product-focused roles"
                className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
              />
            </div>
          </section>

          {/* Validation Feedback */}
          {validationError && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            >
              {validationError}
            </div>
          )}

          {/* Form Footer Actions */}
          <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Clear Form
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 whitespace-nowrap shrink-0"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              <span>{isSubmitting ? 'Analyzing Market Signals...' : 'Run Career Analysis'}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </form>

        {/* Right Column: Live Intake Snapshot & CareerReport Contract Preview */}
        <aside className="space-y-6 lg:col-span-5 lg:sticky lg:top-8">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="border-b border-slate-100 pb-4">
              <h2 className="font-display text-base font-semibold text-slate-900">
                Profile Calibration Snapshot
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Structured payload sent to PRISM Market Mirror
              </p>
            </div>

            <dl className="divide-y divide-slate-100 text-sm">
              <div className="flex items-baseline justify-between gap-4 py-3">
                <dt className="text-slate-500">Stage</dt>
                <dd className="text-right font-medium text-slate-900">
                  {selectedStageMeta?.label ?? 'Not set'}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 py-3">
                <dt className="text-slate-500">Weekly Bandwidth</dt>
                <dd className="font-mono-tabular text-right font-medium text-slate-900">
                  {intake.weeklyHoursAvailable} hrs/wk · {ninetyDayHourBudget}h / 90d
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 py-3">
                <dt className="text-slate-500">Target Market</dt>
                <dd className="text-right font-medium text-slate-900">
                  {intake.targetLocation?.trim() || 'Global / Flexible'}
                </dd>
              </div>
              <div className="py-3">
                <dt className="mb-1.5 text-slate-500">
                  Current Skills ({intake.currentSkills.length})
                </dt>
                <dd className="text-xs leading-relaxed text-slate-800">
                  {intake.currentSkills.length > 0
                    ? intake.currentSkills.join(' · ')
                    : 'No skills added yet'}
                </dd>
              </div>
              <div className="py-3">
                <dt className="mb-1.5 text-slate-500">
                  Interests ({intake.interests.length})
                </dt>
                <dd className="text-xs leading-relaxed text-slate-800">
                  {intake.interests.length > 0
                    ? intake.interests.join(' · ')
                    : 'No interests selected yet'}
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-6">
            <h3 className="font-display text-sm font-semibold text-slate-900">
              What your CareerReport generates
            </h3>
            <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-slate-600">
              <li className="flex items-baseline justify-between gap-3 border-b border-slate-200/70 pb-2">
                <span className="font-medium text-slate-800">Career Match Score</span>
                <span className="font-mono-tabular text-slate-500">0–100 index</span>
              </li>
              <li className="flex items-baseline justify-between gap-3 border-b border-slate-200/70 pb-2">
                <span className="font-medium text-slate-800">Ranked Career Paths</span>
                <span className="font-mono-tabular text-slate-500">2–3 paths</span>
              </li>
              <li className="flex items-baseline justify-between gap-3 border-b border-slate-200/70 pb-2">
                <span className="font-medium text-slate-800">Skill-Gap Matrix</span>
                <span className="font-mono-tabular text-slate-500">Prioritized</span>
              </li>
              <li className="flex items-baseline justify-between gap-3 border-b border-slate-200/70 pb-2">
                <span className="font-medium text-slate-800">30 / 60 / 90-Day Roadmap</span>
                <span className="font-mono-tabular text-slate-500">Courses & tasks</span>
              </li>
              <li className="flex items-baseline justify-between gap-3 border-b border-slate-200/70 pb-2">
                <span className="font-medium text-slate-800">Market Mirror Citations</span>
                <span className="font-mono-tabular text-slate-500">Live web signals</span>
              </li>
              <li className="flex items-baseline justify-between gap-3">
                <span className="font-medium text-slate-800">Shareable Career Card</span>
                <span className="font-mono-tabular text-slate-500">1-page brief</span>
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
};
