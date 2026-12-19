"use client";

import Link from "next/link";
import { AlertTriangle, Gauge } from "lucide-react";
import type { QuotaEvaluation } from "@/lib/billing/quotaGuard";

export function QuotaUsageBar({ quota }: { quota: QuotaEvaluation | null }) {
  if (!quota) return null;

  const consumedMin = Math.round(quota.consumedSeconds / 60);
  const totalMin = Math.round(quota.quotaSeconds / 60);
  const remainingMin = Math.max(0, totalMin - consumedMin);

  const barColor =
    quota.warningLevel === "limit_100"
      ? "bg-rose-500"
      : quota.warningLevel === "warn_80"
        ? "bg-amber-500"
        : "bg-brand-600";

  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3.5 shadow-sm">
      <div className="flex items-center justify-between text-xs mb-1.5">
        <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-200">
          <Gauge className="w-3.5 h-3.5 text-brand-600 dark:text-brand-400" />
          Cuota mensual
        </span>
        <span className="font-mono text-[11px] text-slate-600 dark:text-slate-400">
          {consumedMin}/{totalMin} min
        </span>
      </div>

      <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-300 ${barColor}`}
          style={{ width: `${Math.min(100, quota.percentUsed)}%` }}
        />
      </div>

      <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
        <span>{remainingMin} min restantes</span>
        <Link
          href="/billing"
          className="font-semibold text-brand-600 dark:text-brand-400 hover:underline"
        >
          {quota.planId === "pro_15h" ? "Gestionar" : "Mejorar a Pro"}
        </Link>
      </div>

      {quota.warningLevel === "warn_80" && (
        <p className="mt-2 flex items-start gap-1.5 text-[11px] text-amber-800 dark:text-amber-200 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 rounded-lg px-2 py-1.5">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
          <span>Superaste el 80% de tu cuota mensual.</span>
        </p>
      )}

      {quota.warningLevel === "limit_100" && (
        <p className="mt-2 flex items-start gap-1.5 text-[11px] text-rose-800 dark:text-rose-200 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 rounded-lg px-2 py-1.5">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
          <span>
            Alcanzaste el 100% del plan. Las reuniones activas tienen{" "}
            {Math.round(quota.graceSeconds / 60)} min de gracia.
          </span>
        </p>
      )}
    </div>
  );
}
