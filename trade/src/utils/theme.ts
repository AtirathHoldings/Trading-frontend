export type ThemeMode = 'Light' | 'Dark' | 'System';

const THEME_STORAGE_KEY = 'theme';

const normalizeTheme = (value?: string | null): ThemeMode => {
  const lower = (value || '').toLowerCase();
  if (lower === 'dark') return 'Dark';
  if (lower === 'system') return 'System';
  return 'Light';
};

export const getSavedTheme = (): ThemeMode => {
  try {
    return normalizeTheme(localStorage.getItem(THEME_STORAGE_KEY));
  } catch {
    return 'Light';
  }
};

export const resolveTheme = (mode: ThemeMode): 'light' | 'dark' => {
  if (mode === 'System') {
    const prefersDark =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches;
    return prefersDark ? 'dark' : 'light';
  }
  return mode === 'Dark' ? 'dark' : 'light';
};

export const applyTheme = (mode: ThemeMode | string): ThemeMode => {
  const normalized = normalizeTheme(mode);
  const resolved = resolveTheme(normalized);
  const root = document.documentElement;
  root.setAttribute('data-theme', resolved);
  root.setAttribute('data-theme-mode', normalized.toLowerCase());
  // Force immediate repaint when toggling root filter between dark and light in Chromium
  root.style.filter = resolved === 'dark' ? 'invert(0.92) hue-rotate(180deg)' : 'none';
  void root.offsetHeight;
  try {
    localStorage.setItem(THEME_STORAGE_KEY, normalized);
  } catch {
    // ignore storage errors
  }
  return normalized;
};

let mediaListenerInitialized = false;

export const initTheme = (): void => {
  applyTheme(getSavedTheme());

  if (
    !mediaListenerInitialized &&
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function'
  ) {
    mediaListenerInitialized = true;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => {
      if (getSavedTheme() === 'System') {
        applyTheme('System');
      }
    };
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', handleChange);
    } else {
      mq.addListener(handleChange);
    }
  }
};
