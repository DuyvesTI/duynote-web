"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export type ThemeMode = "system" | "light" | "dark";
export type ResolvedTheme = "light" | "dark";

interface ThemeContextValue {
  themeMode: ThemeMode;
  resolvedTheme: ResolvedTheme;
  setThemeMode: (mode: ThemeMode) => void;
  cycleTheme: () => void;
}

const STORAGE_KEY = "duynote-theme";

const ThemeContext = createContext<ThemeContextValue>({
  themeMode: "system",
  resolvedTheme: "light",
  setThemeMode: () => {},
  cycleTheme: () => {},
});

function getSystemPrefersDark(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function applyThemeToDom(mode: ThemeMode): ResolvedTheme {
  const isDark =
    mode === "dark" || (mode === "system" && getSystemPrefersDark());
  const resolved: ResolvedTheme = isDark ? "dark" : "light";
  if (typeof document !== "undefined") {
    document.documentElement.classList.toggle("dark", isDark);
    document.documentElement.dataset.themeMode = mode;
    document.documentElement.style.colorScheme = resolved;
  }
  return resolved;
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [themeMode, setThemeModeState] = useState<ThemeMode>("system");
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>("light");

  useEffect(() => {
    let initial: ThemeMode = "system";
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "light" || saved === "dark" || saved === "system") {
        initial = saved;
      }
    } catch {
      // Ignore storage access errors
    }

    setThemeModeState(initial);
    setResolvedTheme(applyThemeToDom(initial));

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onSystemChange = () => {
      setThemeModeState((current) => {
        if (current === "system") {
          setResolvedTheme(applyThemeToDom("system"));
        }
        return current;
      });
    };

    media.addEventListener("change", onSystemChange);
    return () => media.removeEventListener("change", onSystemChange);
  }, []);

  const setThemeMode = useCallback((mode: ThemeMode) => {
    setThemeModeState(mode);
    setResolvedTheme(applyThemeToDom(mode));
    try {
      if (mode === "system") {
        localStorage.removeItem(STORAGE_KEY);
      } else {
        localStorage.setItem(STORAGE_KEY, mode);
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const cycleTheme = useCallback(() => {
    const systemDark = getSystemPrefersDark();
    if (themeMode === "system") {
      // First click immediately flips to the opposite of the device theme
      setThemeMode(systemDark ? "light" : "dark");
    } else if (
      (systemDark && themeMode === "light") ||
      (!systemDark && themeMode === "dark")
    ) {
      // Second click switches to the other explicit theme
      setThemeMode(themeMode === "dark" ? "light" : "dark");
    } else {
      // Third click returns to automatic device theme
      setThemeMode("system");
    }
  }, [themeMode, setThemeMode]);

  return (
    <ThemeContext.Provider
      value={{ themeMode, resolvedTheme, setThemeMode, cycleTheme }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
