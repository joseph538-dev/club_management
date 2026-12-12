const THEME_STORAGE_KEY = "hive_theme";

export function getInitialDarkMode() {
  if (typeof window === "undefined") return false;
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === "dark") return true;
    if (saved === "light") return false;
    if (window.matchMedia?.("(prefers-color-scheme: dark)").matches) {
      return true;
    }
  } catch {
    // Ignore storage access errors
  }
  return document.documentElement.classList.contains("dark");
}

export function applyThemeClass(isDark) {
  if (typeof document === "undefined") return;
  const dark = Boolean(isDark);
  document.documentElement.classList.toggle("dark", dark);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute("content", dark ? "#36393E" : "#f9edc1");
  }
}

export function persistDarkMode(isDark) {
  applyThemeClass(isDark);
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, isDark ? "dark" : "light");
  } catch {
    // Ignore storage access errors
  }
}
