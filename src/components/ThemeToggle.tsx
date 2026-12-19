"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";

export function ThemeToggle() {
  const { themeMode, resolvedTheme, cycleTheme } = useTheme();

  const label =
    themeMode === "system"
      ? `Tema automático del dispositivo (${resolvedTheme === "dark" ? "Oscuro" : "Claro"}) — clic para cambiar`
      : themeMode === "dark"
        ? "Tema oscuro activo — clic para cambiar"
        : "Tema claro activo — clic para cambiar";

  const shortText =
    themeMode === "system"
      ? "Auto"
      : themeMode === "dark"
        ? "Oscuro"
        : "Claro";

  return (
    <button
      type="button"
      onClick={cycleTheme}
      title={label}
      aria-label={label}
      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-medium transition-colors"
    >
      {themeMode === "system" ? (
        <Monitor className="w-3.5 h-3.5 text-brand-600 dark:text-brand-400 shrink-0" />
      ) : resolvedTheme === "dark" ? (
        <Moon className="w-3.5 h-3.5 text-sky-400 shrink-0" />
      ) : (
        <Sun className="w-3.5 h-3.5 text-amber-500 shrink-0" />
      )}
      <span className="hidden sm:inline">{shortText}</span>
    </button>
  );
}
