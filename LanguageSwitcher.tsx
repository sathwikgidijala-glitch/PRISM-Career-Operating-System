import { useEffect, useRef, useState } from 'react';
import { Check, Globe } from 'lucide-react';
import type { LanguageCode } from '../types/career';
import { getLanguageMeta, REGIONAL_LANGUAGES } from '../utils/i18n';

interface LanguageSwitcherProps {
  language: LanguageCode;
  onChangeLanguage: (next: LanguageCode) => void;
}

export function LanguageSwitcher({ language, onChangeLanguage }: LanguageSwitcherProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);
  const current = getLanguageMeta(language);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Choose regional language"
        title="Regional Language (State-wise)"
        className="prism-surface-btn inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition-all hover:scale-[1.02]"
      >
        <Globe className="h-3.5 w-3.5 text-blue-600 shrink-0" aria-hidden="true" />
        <span className="font-bold">{current.shortTag}</span>
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Indian regional languages by state"
          className="prism-theme-popover absolute right-0 top-[calc(100%+10px)] z-50 w-[300px] sm:w-[330px] rounded-2xl border p-3 shadow-2xl backdrop-blur-2xl max-h-[75vh] overflow-y-auto"
        >
          <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-slate-200/70">
            <span className="font-display text-xs font-bold uppercase tracking-wide">
              Regional Languages
            </span>
            <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700">
              9 Indian States &amp; Global
            </span>
          </div>

          <div className="grid grid-cols-1 gap-1">
            {REGIONAL_LANGUAGES.map((lang) => {
              const active = lang.code === language;
              return (
                <button
                  key={lang.code}
                  type="button"
                  role="menuitemradio"
                  aria-checked={active}
                  onClick={() => {
                    onChangeLanguage(lang.code);
                    setOpen(false);
                  }}
                  className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition-all ${
                    active
                      ? 'border-blue-500 bg-blue-50/80'
                      : 'border-slate-200/60 hover:border-blue-300 hover:bg-slate-50/70'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold">{lang.nativeName}</span>
                      <span className="text-[11px] text-slate-500">({lang.englishName})</span>
                    </div>
                    <p className="text-[10px] text-slate-500 truncate">{lang.states}</p>
                  </div>
                  {active && (
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white">
                      <Check className="h-3 w-3" aria-hidden="true" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
