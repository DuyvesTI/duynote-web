"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  ExternalLink,
  Globe,
  Loader2,
  Sparkles,
} from "lucide-react";
import { PLANS, type PlanDefinition } from "@/lib/billing/plans";
import type { QuotaEvaluation } from "@/lib/billing/quotaGuard";

interface UsageEntry {
  id: string;
  recordingId: string | null;
  secondsConsumed: number;
  reason: string;
  createdAt: string;
}

interface UsageResponse {
  quota: QuotaEvaluation;
  plan: PlanDefinition;
  availableProviders?: {
    mercadopago: boolean;
    paddle: boolean;
  };
  subscription: {
    planId: "trial" | "pro_15h";
    status: string;
    provider: string;
    currentPeriodStart: string;
    currentPeriodEnd: string;
    cancelAtPeriodEnd: boolean;
  };
  recentEntries: UsageEntry[];
}

function formatStatusLabel(status: string, cancelAtPeriodEnd: boolean): string {
  if (cancelAtPeriodEnd) return "Cancelación programada";
  switch (status) {
    case "active":
      return "Suscripción activa";
    case "past_due":
      return "Pago pendiente";
    case "canceled":
      return "Cancelada";
    case "trialing":
    default:
      return "Plan gratuito activo";
  }
}

function formatReasonLabel(reason: string): string {
  switch (reason) {
    case "stt_chunk":
      return "Transcripción de audio IA";
    case "adjustment":
      return "Ajuste de cuota";
    default:
      return "Procesamiento de reunión";
  }
}

function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.round(seconds));
  if (safe < 60) return `${safe} s`;
  const mins = Math.floor(safe / 60);
  const rem = safe % 60;
  return rem === 0 ? `${mins} min` : `${mins} min ${rem} s`;
}

export default function BillingPage() {
  const [data, setData] = useState<UsageResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [regionMode, setRegionMode] = useState<"chile" | "intl">("chile");
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutSuccess, setCheckoutSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("checkout") === "success") {
        setCheckoutSuccess(true);
      }
    }

    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/usage");
        if (res.ok) {
          const json = (await res.json()) as UsageResponse;
          if (active) setData(json);
        } else {
          if (active) setError("No se pudo cargar la información de tu plan.");
        }
      } catch {
        if (active) setError("Error de red cargando facturación.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handlePlanAction = async () => {
    setCheckoutLoading(true);
    setError(null);
    try {
      const isPro = data?.subscription.planId === "pro_15h";
      const provider = isPro
        ? data?.subscription.provider === "paddle"
          ? "paddle"
          : data?.subscription.provider === "lemonsqueezy"
            ? "lemonsqueezy"
            : "mercadopago"
        : regionMode === "chile"
          ? "mercadopago"
          : "paddle";

      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider,
          planId: "pro_15h",
          action: isPro ? "portal" : "checkout",
        }),
      });
      const json = (await res.json()) as {
        checkoutUrl?: string;
        portalUrl?: string | null;
        error?: string;
      };

      const targetUrl = isPro ? json.portalUrl : json.checkoutUrl;
      if (!res.ok || !targetUrl) {
        setError(
          json.error ??
            (isPro
              ? "El portal de gestión aún no está disponible."
              : "No se pudo generar el enlace de pago.")
        );
        return;
      }
      window.open(targetUrl, "_blank", "noopener,noreferrer");
    } catch {
      setError("Error de red iniciando la operación de facturación.");
    } finally {
      setCheckoutLoading(false);
    }
  };

  if (loading) {
    return (
      <main className="max-w-5xl w-full mx-auto px-4 py-12 flex items-center justify-center gap-2 text-sm text-slate-500 dark:text-slate-400">
        <Loader2 className="w-4 h-4 animate-spin" />
        Cargando tu plan y consumo mensual...
      </main>
    );
  }

  const quota = data?.quota ?? null;
  const sub = data?.subscription ?? null;
  const consumedMin = quota ? Math.round(quota.consumedSeconds / 60) : 0;
  const totalMin = quota ? Math.round(quota.quotaSeconds / 60) : 60;
  const remainingMin = Math.max(0, totalMin - consumedMin);
  const proPlan = PLANS.pro_15h;
  const isPro = sub?.planId === "pro_15h";
  const statusLabel = formatStatusLabel(
    sub?.status ?? "trialing",
    Boolean(sub?.cancelAtPeriodEnd)
  );

  return (
    <main className="max-w-5xl w-full mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/notes"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Volver a mis notas
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
            Tu Plan y Consumo Mensual
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Administra tus minutos disponibles, revisa tu actividad y mejora tu
            plan cuando lo necesites.
          </p>
        </div>

        {!isPro && (
          <div className="inline-flex rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-1 text-xs shadow-sm">
            <button
              type="button"
              onClick={() => setRegionMode("chile")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-colors ${
                regionMode === "chile"
                  ? "bg-slate-900 dark:bg-brand-600 text-white"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <CreditCard className="w-3.5 h-3.5" />
              Chile (CLP · Mercado Pago)
            </button>
            <button
              type="button"
              onClick={() => setRegionMode("intl")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-colors ${
                regionMode === "intl"
                  ? "bg-slate-900 dark:bg-brand-600 text-white"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              Internacional (USD · Paddle)
            </button>
          </div>
        )}
      </div>

      {checkoutSuccess && (
        <div className="rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 px-4 py-3 text-xs text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>
            ¡Recibimos tu solicitud de suscripción! En unos segundos tu cuenta
            reflejará automáticamente las 15 horas mensuales de DuyNote Pro.
          </span>
        </div>
      )}

      {error && (
        <div className="rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 px-4 py-3 text-xs text-rose-700 dark:text-rose-300 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Current Plan & Usage Summary */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
        <section className="md:col-span-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-brand-50 dark:bg-brand-500/15 text-brand-700 dark:text-brand-300 border border-brand-200 dark:border-brand-500/30 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                {isPro ? "DuyNote Pro 15h" : "Starter Gratis (60 min/mes)"}
              </span>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {statusLabel}
              </span>
            </div>

            <div className="mt-5">
              <div className="flex items-baseline justify-between">
                <span className="text-3xl font-bold text-slate-950 dark:text-white tabular-nums">
                  {consumedMin}{" "}
                  <span className="text-base font-medium text-slate-500 dark:text-slate-400">
                    / {totalMin} min
                  </span>
                </span>
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
                  {quota?.percentUsed ?? 0}% usado
                </span>
              </div>

              <div className="mt-3 w-full h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${
                    quota?.warningLevel === "limit_100"
                      ? "bg-rose-500"
                      : quota?.warningLevel === "warn_80"
                        ? "bg-amber-500"
                        : "bg-brand-600"
                  }`}
                  style={{ width: `${Math.min(100, quota?.percentUsed ?? 0)}%` }}
                />
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>
                  Disponibles este mes:{" "}
                  <strong className="text-slate-900 dark:text-slate-100 tabular-nums">
                    {remainingMin} min
                  </strong>
                </span>
                {sub && (
                  <span>
                    {sub.cancelAtPeriodEnd ? "Vigente hasta" : "Renueva el"}{" "}
                    {new Date(sub.currentPeriodEnd).toLocaleDateString("es-CL")}
                  </span>
                )}
              </div>
            </div>

            {sub?.status === "past_due" && (
              <p className="mt-4 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 px-3.5 py-2.5 text-xs text-amber-800 dark:text-amber-200">
                Tu último pago está pendiente. Actualiza tu medio de pago desde
                el portal para evitar interrupciones.
              </p>
            )}

            {sub?.cancelAtPeriodEnd && (
              <p className="mt-4 rounded-xl bg-sky-50 dark:bg-sky-500/10 border border-sky-200 dark:border-sky-500/30 px-3.5 py-2.5 text-xs text-sky-800 dark:text-sky-200">
                Tu suscripción Pro seguirá activa hasta el{" "}
                {new Date(sub.currentPeriodEnd).toLocaleDateString("es-CL")}.
                Luego pasarás automáticamente al plan gratuito de 60 min/mes.
              </p>
            )}

            {quota?.warningLevel === "warn_80" && (
              <p className="mt-4 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 px-3.5 py-2.5 text-xs text-amber-800 dark:text-amber-200">
                Has consumido más del 80% de tus minutos mensuales. Considera
                actualizar a Pro 15h para evitar interrupciones.
              </p>
            )}

            {quota?.warningLevel === "limit_100" && (
              <p className="mt-4 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 px-3.5 py-2.5 text-xs text-rose-800 dark:text-rose-200">
                Alcanzaste el 100% de tu cuota. Las reuniones ya iniciadas
                cuentan con un margen de gracia de{" "}
                {Math.round(quota.graceSeconds / 60)} minutos, pero no podrás
                iniciar nuevas grabaciones hasta mejorar tu plan.
              </p>
            )}
          </div>

          <p className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-400 dark:text-slate-500">
            Privacidad Zero-Retention: cada fragmento de audio subido a Amazon
            S3 se elimina inmediatamente después de transcribirse.
          </p>
        </section>

        {/* Upgrade / Manage Card */}
        <section className="md:col-span-5 rounded-2xl bg-slate-950 dark:bg-slate-900 text-white p-6 shadow-apple-dark border border-slate-800 flex flex-col justify-between">
          <div>
            <span className="text-[11px] uppercase tracking-wider font-semibold text-brand-300">
              {isPro ? "Tu suscripción actual" : "Recomendado para uso diario"}
            </span>
            <h2 className="mt-1 text-xl font-bold">{proPlan.name}</h2>
            <div className="mt-3 flex items-baseline gap-1.5 tabular-nums">
              <span className="text-3xl font-bold">
                {regionMode === "chile"
                  ? `$${proPlan.priceClpMonthly.toLocaleString("es-CL")}`
                  : `US$${proPlan.priceUsdMonthly}`}
              </span>
              <span className="text-xs text-slate-400">
                {regionMode === "chile" ? "CLP / mes" : "USD / mes"}
              </span>
            </div>
            {!isPro && (
              <p className="mt-1 text-[11px] text-slate-400">
                {regionMode === "chile"
                  ? "Débito, CuentaRUT, Crédito o Saldo Mercado Pago."
                  : "Tarjetas internacionales, Apple Pay, Google Pay o PayPal vía Paddle."}
              </p>
            )}

            <ul className="mt-4 space-y-2 text-xs text-slate-300">
              {proPlan.features.map((feat) => (
                <li key={feat} className="flex items-start gap-2">
                  <Check className="w-3.5 h-3.5 text-brand-400 shrink-0 mt-0.5" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <button
            type="button"
            disabled={checkoutLoading}
            onClick={() => void handlePlanAction()}
            className="mt-6 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 hover:bg-brand-500 disabled:opacity-60 text-white text-xs font-semibold py-3 transition-colors"
          >
            {checkoutLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <ExternalLink className="w-4 h-4" />
            )}
            <span>
              {isPro
                ? "Gestionar mi suscripción"
                : regionMode === "chile"
                  ? "Suscribirme con Mercado Pago"
                  : "Suscribirme con Paddle"}
            </span>
          </button>
        </section>
      </div>

      {/* Recent Usage Activity (Mobile cards + Desktop table) */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-4">
          <Clock className="w-4 h-4 text-brand-600 dark:text-brand-400" />
          Actividad reciente de transcripción
        </h2>

        {!data?.recentEntries.length ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Aún no registras minutos consumidos en este mes. Graba tu primera
            reunión desde{" "}
            <Link
              href="/notes"
              className="text-brand-600 dark:text-brand-400 font-semibold hover:underline"
            >
              Mis notas
            </Link>
            .
          </p>
        ) : (
          <>
            {/* Mobile Cards */}
            <ul className="md:hidden space-y-2.5">
              {data.recentEntries.map((entry) => (
                <li
                  key={entry.id}
                  className="rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 p-3 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-slate-900 dark:text-white truncate">
                      {formatReasonLabel(entry.reason)}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {new Date(entry.createdAt).toLocaleString("es-CL")}
                    </div>
                  </div>
                  <span className="font-semibold text-brand-700 dark:text-brand-300 shrink-0 tabular-nums">
                    {formatDuration(entry.secondsConsumed)}
                  </span>
                </li>
              ))}
            </ul>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                    <th className="py-2 pr-4 font-semibold">Fecha y hora</th>
                    <th className="py-2 pr-4 font-semibold">Actividad</th>
                    <th className="py-2 font-semibold text-right">
                      Tiempo procesado
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {data.recentEntries.map((entry) => (
                    <tr key={entry.id}>
                      <td className="py-2.5 pr-4 text-slate-600 dark:text-slate-300">
                        {new Date(entry.createdAt).toLocaleString("es-CL")}
                      </td>
                      <td className="py-2.5 pr-4 text-slate-800 dark:text-slate-200 font-medium">
                        {formatReasonLabel(entry.reason)}
                      </td>
                      <td className="py-2.5 text-right font-semibold text-slate-900 dark:text-white tabular-nums">
                        {formatDuration(entry.secondsConsumed)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </main>
  );
}
