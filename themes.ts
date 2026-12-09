export type ThemeId =
  | 'prism-light'
  | 'midnight-dark'
  | 'aurora-violet'
  | 'emerald-cyber'
  | 'sunset-coral'
  | 'ocean-breeze';

export interface PrismTheme {
  id: ThemeId;
  name: string;
  tagline: string;
  mode: 'light' | 'dark';
  metaColor: string;
  swatches: [string, string, string];
}

export const THEME_STORAGE_KEY = 'prism_theme_v1';

export const PRISM_THEMES: PrismTheme[] = [
  {
    id: 'prism-light',
    name: 'Prism White',
    tagline: 'Crisp white glass with electric sapphire glow',
    mode: 'light',
    metaColor: '#2563eb',
    swatches: ['#ffffff', '#2563eb', '#8b5cf6'],
  },
  {
    id: 'midnight-dark',
    name: 'Midnight Dark',
    tagline: 'Deep obsidian night mode with neon sky accents',
    mode: 'dark',
    metaColor: '#0b1120',
    swatches: ['#0b1120', '#38bdf8', '#6366f1'],
  },
  {
    id: 'aurora-violet',
    name: 'Aurora Violet',
    tagline: 'Vibrant cosmic purple, magenta & cyan aurora',
    mode: 'dark',
    metaColor: '#130b2c',
    swatches: ['#130b2c', '#a855f7', '#ec4899'],
  },
  {
    id: 'emerald-cyber',
    name: 'Emerald Matrix',
    tagline: 'Dark cyber forest with electric emerald energy',
    mode: 'dark',
    metaColor: '#061614',
    swatches: ['#061614', '#10b981', '#06b6d4'],
  },
  {
    id: 'sunset-coral',
    name: 'Sunset Coral',
    tagline: 'Warm sunlit peach with vibrant rose & amber',
    mode: 'light',
    metaColor: '#e11d48',
    swatches: ['#fff7f2', '#f43f5e', '#f97316'],
  },
  {
    id: 'ocean-breeze',
    name: 'Ocean Prism',
    tagline: 'Bright aqua sky with vivid cyan & teal depth',
    mode: 'light',
    metaColor: '#0284c7',
    swatches: ['#f0fdfa', '#0284c7', '#14b8a6'],
  },
];

export function isValidThemeId(value: string | null | undefined): value is ThemeId {
  return PRISM_THEMES.some((t) => t.id === value);
}

export function getThemeMeta(id: ThemeId): PrismTheme {
  return PRISM_THEMES.find((t) => t.id === id) ?? PRISM_THEMES[0];
}

export function loadStoredTheme(): ThemeId {
  if (typeof window === 'undefined') return 'prism-light';
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (isValidThemeId(saved)) return saved;
  } catch {
    // Ignore storage errors
  }
  return 'prism-light';
}

export function applyThemeToDocument(id: ThemeId): void {
  if (typeof document === 'undefined') return;
  const meta = getThemeMeta(id);
  document.documentElement.dataset.theme = meta.id;
  document.documentElement.dataset.themeMode = meta.mode;

  const themeMetaEl = document.querySelector('meta[name="theme-color"]');
  if (themeMetaEl) {
    themeMetaEl.setAttribute('content', meta.metaColor);
  }

  try {
    localStorage.setItem(THEME_STORAGE_KEY, meta.id);
  } catch {
    // Ignore storage errors
  }
}
