import { useEffect, useRef, useState } from 'react';
import { Check, Moon, Palette, Sparkles, Sun } from 'lucide-react';
import { getThemeMeta, PRISM_THEMES, type ThemeId } from '../utils/themes';

interface ThemeSwitcherProps {
  theme: ThemeId;
  onChangeTheme: (next: ThemeId) => void;
}

export function ThemeSwitcher({ theme, onChangeTheme }: ThemeSwitcherProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const current = getThemeMeta(theme);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const handleQuickModeFlip = () => {
    onChangeTheme(current.mode === 'dark' ? 'prism-light' : 'midnight-dark');
  };

  return (
    <div ref={containerRef} className="relative flex items-center gap-1.5">
      {/* Quick Light / Dark Flip */}
      <button
        type="button"
        onClick={handleQuickModeFlip}
        title={current.mode === 'dark' ? 'Switch to White Light Mode' : 'Switch to Midnight Dark Mode'}
        aria-label={current.mode === 'dark' ? 'Switch to White Light Mode' : 'Switch to Midnight Dark Mode'}
        className="prism-surface-btn inline-flex h-[38px] w-[38px] items-center justify-center rounded-xl border text-xs font-semibold transition-all hover:scale-[1.03]"
      >
        {current.mode === 'dark' ? (
          <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
        ) : (
          <Moon className="h-4 w-4 text-indigo-600" aria-hidden="true" />
        )}
      </button>

      {/* Multi-Color Theme Studio Button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Choose color theme"
        className="prism-surface-btn inline-flex min-h-[38px] items-center gap-2 rounded-xl border px-2.5 sm:px-3 py-1.5 text-xs font-semibold transition-all hover:scale-[1.02]"
      >
        <span
          className="h-3.5 w-3.5 rounded-full ring-2 ring-white/50 shadow-xs shrink-0"
          style={{
            background: `linear-gradient(135deg, ${current.swatches[1]}, ${current.swatches[2]})`,
          }}
          aria-hidden="true"
        />
        <Palette className="h-3.5 w-3.5 opacity-80 sm:hidden" aria-hidden="true" />
        <span className="hidden sm:inline whitespace-nowrap">{current.name}</span>
      </button>

      {/* Vibrant Theme Picker Popover */}
      {open && (
        <div
          role="menu"
          aria-label="Display color themes"
          className="prism-theme-popover absolute right-0 top-[calc(100%+10px)] z-50 w-[300px] sm:w-[332px] rounded-2xl border p-3.5 shadow-2xl backdrop-blur-2xl"
        >
          <div className="flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-slate-200/70">
            <div className="flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
              <span className="font-display text-xs font-bold tracking-wide uppercase">
                Display &amp; Color Themes
              </span>
            </div>
            <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700">
              6 Modes
            </span>
          </div>

          <div className="grid grid-cols-1 gap-1.5">
            {PRISM_THEMES.map((item) => {
              const active = item.id === theme;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={active}
                  onClick={() => {
                    onChangeTheme(item.id);
                    setOpen(false);
                  }}
                  className={`flex items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-left transition-all ${
                    active
                      ? 'border-blue-500 bg-blue-50/80 shadow-xs'
                      : 'border-slate-200/70 hover:border-blue-300 hover:bg-slate-50/70'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {/* 3-Stop Visual Theme Swatch Preview */}
                    <span
                      className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-black/10 shadow-inner overflow-hidden"
                      style={{ backgroundColor: item.swatches[0] }}
                      aria-hidden="true"
                    >
                      <span
                        className="absolute inset-0 opacity-90"
                        style={{
                          background: `radial-gradient(circle at 25% 25%, ${item.swatches[1]} 0%, transparent 65%), radial-gradient(circle at 80% 80%, ${item.swatches[2]} 0%, transparent 65%)`,
                        }}
                      />
                      <span
                        className="relative h-2.5 w-2.5 rounded-full ring-1 ring-white/80"
                        style={{
                          background: `linear-gradient(135deg, ${item.swatches[1]}, ${item.swatches[2]})`,
                        }}
                      />
                    </span>

                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold truncate">{item.name}</span>
                        <span className="rounded px-1.5 py-0.2 text-[9px] font-bold uppercase tracking-wider bg-slate-100 text-slate-600">
                          {item.mode}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 truncate">{item.tagline}</p>
                    </div>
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
