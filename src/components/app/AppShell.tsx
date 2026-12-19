"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { CreditCard, FileText, LogOut, Sparkles } from "lucide-react";
import { PwaRegistrar } from "@/components/PwaRegistrar";
import { ThemeToggle } from "@/components/ThemeToggle";

export interface AppShellUser {
  id: string;
  email: string;
  displayName: string | null;
  planId: string;
  authMode: "cognito" | "mock";
}

export function AppShell({
  user,
  children,
}: {
  user: AppShellUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors">
      <PwaRegistrar />
      <header className="sticky top-0 z-40 bg-white/90 dark:bg-slate-900/90 backdrop-blur-lg border-b border-slate-200/80 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 h-14 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2.5 sm:gap-6 min-w-0">
            <Link
              href="/notes"
              className="flex items-center gap-2 font-semibold text-slate-950 dark:text-white shrink-0"
            >
              <img
                src="/duynote-icon.png"
                alt="DuyNote"
                width={28}
                height={28}
                className="w-7 h-7 rounded-lg"
              />
              <span className="tracking-tight text-sm sm:text-base">DuyNote</span>
              <span className="hidden sm:inline-flex text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-full bg-brand-50 dark:bg-brand-500/15 text-brand-700 dark:text-brand-300 border border-brand-200 dark:border-brand-500/30">
                {user.planId === "pro_15h" ? "Pro 15h" : "Trial"}
              </span>
            </Link>

            <nav aria-label="Principal" className="flex items-center gap-1">
              <Link
                href="/notes"
                className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  pathname.startsWith("/notes")
                    ? "bg-slate-900 dark:bg-brand-600 text-white"
                    : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                <FileText className="w-3.5 h-3.5 shrink-0" />
                <span>Notas</span>
              </Link>
              <Link
                href="/billing"
                className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  pathname.startsWith("/billing")
                    ? "bg-slate-900 dark:bg-brand-600 text-white"
                    : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                <CreditCard className="w-3.5 h-3.5 shrink-0" />
                <span className="sm:hidden">Plan</span>
                <span className="hidden sm:inline">Plan y Consumo</span>
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5">
            {user.authMode === "mock" && (
              <span className="hidden md:inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-500/30">
                <Sparkles className="w-3 h-3" />
                Dev Mock
              </span>
            )}
            <ThemeToggle />
            <span className="hidden lg:inline text-xs text-slate-500 dark:text-slate-400 max-w-[160px] truncate">
              {user.displayName || user.email}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              title="Cerrar sesión"
              aria-label="Cerrar sesión"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Salir</span>
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 flex flex-col">{children}</div>
    </div>
  );
}
