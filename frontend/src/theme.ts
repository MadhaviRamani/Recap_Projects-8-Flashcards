export type Theme = "light" | "dark";

const STORAGE_KEY = "theme";

// The saved choice, or, on the very first visit, the operating system's setting.
// localStorage can throw (private mode, blocked storage), so every access is guarded.
export function loadTheme(): Theme {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    // ignore: fall back to the system setting below
  }
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function saveTheme(theme: Theme) {
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // ignore: the choice just won't survive a reload
  }
}

// Sets <html data-theme="light|dark">, which index.css reads.
export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
}
