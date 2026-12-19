"use client";

import { useState } from "react";
import Link from "next/link";
import { Building2, Check, Globe, Laptop, Sparkles } from "lucide-react";
import { PLANS } from "@/lib/billing/plans";
import { SpotlightCard } from "@/components/ui/SpotlightCard";

type CurrencyMode = "CLP" | "USD";

export function PricingSection() {
  const [currency, setCurrency] = useState<CurrencyMode>("CLP");

  return (
    <section
      id="precios"
      className="py-20 sm:py-28 bg-slate-950 text-white border-t border-slate-800 relative overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[780px] h-[340px] bg-gradient-to-b from-brand-600/20 via-indigo-600/10 to-transparent blur-3xl"
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 relative">
        <div data-reveal className="text-center max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-600/20 border border-brand-500/30 text-brand-300 text-xs font-semibold mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Planes claros · DuyNote Cloud</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-bold tracking-[-0.03em]">
            Empieza gratis. Crece cuando lo necesites.
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-400">
            IA en la nube incluida desde el primer minuto, sin configurar API
            Keys ni contratos de permanencia.
          </p>

          {/* Currency / Region Sliding Toggle */}
          <div className="mt-7 inline-flex items-center p-1 rounded-full bg-slate-900/90 border border-white/10 backdrop-blur-md">
            <button
              type="button"
              onClick={() => setCurrency("CLP")}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-all duration-200 ${
                currency === "CLP"
                  ? "bg-brand-600 text-white shadow-md shadow-brand-600/30"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Chile (CLP $) · Mercado Pago
            </button>
            <button
              type="button"
              onClick={() => setCurrency("USD")}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition-all duration-200 ${
                currency === "USD"
                  ? "bg-brand-600 text-white shadow-md shadow-brand-600/30"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Internacional (USD) · Lemon Squeezy</span>
            </button>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {/* 1. Starter Gratis (60 min/mo) */}
          <SpotlightCard
            reveal
            spotlightColor="rgba(56, 189, 248, 0.14)"
            className="rounded-3xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 p-7 flex flex-col justify-between transition-colors"
          >
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-sky-400 mb-3">
                <Laptop className="w-4 h-4" />
                <span>Web App · Para empezar</span>
              </div>
              <h3 className="text-xl font-bold">Starter Gratis</h3>
              <p className="mt-2 text-3xl font-bold tabular-nums">
                $0{" "}
                <span className="text-xs font-normal text-slate-400">
                  / mes · 60 min incluidos
                </span>
              </p>
              <p className="mt-2 text-xs text-slate-400">
                {PLANS.trial.tagline}
              </p>
              <ul className="mt-6 space-y-2.5 text-xs text-slate-300">
                {PLANS.trial.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-sky-400 shrink-0" />
                    <span>{f}</span>
                  </li>
                ))}
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-sky-400 shrink-0" />
                  <span>Sin tarjeta de crédito para comenzar</span>
                </li>
              </ul>
            </div>
            <Link
              href="/login"
              className="mt-7 w-full inline-flex items-center justify-center rounded-full bg-white hover:bg-slate-100 active:scale-[0.99] text-slate-950 text-xs font-semibold py-3 transition-all"
            >
              Empezar gratis ahora
            </Link>
          </SpotlightCard>

          {/* 2. DuyNote Pro 15h (Animated Border Beam Flagship Plan) */}
          <div data-reveal className="border-beam-pro shadow-apple-dark relative">
            <span className="absolute -top-3 right-6 z-20 px-3 py-0.5 rounded-full bg-brand-600 text-white text-[11px] font-semibold shadow-md shadow-brand-600/40">
              Más elegido
            </span>
            <SpotlightCard
              spotlightColor="rgba(96, 165, 250, 0.22)"
              className="h-full rounded-[22.5px] bg-gradient-to-b from-brand-900/75 via-[#101626] to-slate-900 p-7 flex flex-col justify-between"
            >
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-brand-300 mb-3">
                  <Sparkles className="w-4 h-4" />
                  <span>IA Cloud Incluida · 15 horas/mes</span>
                </div>
                <h3 className="text-xl font-bold">{PLANS.pro_15h.name}</h3>
                <p
                  key={currency}
                  className="mt-2 text-3xl font-bold tabular-nums animate-fade-slide-up"
                >
                  {currency === "CLP" ? (
                    <>
                      ${PLANS.pro_15h.priceClpMonthly.toLocaleString("es-CL")}{" "}
                      <span className="text-xs font-normal text-slate-300">
                        CLP / mes
                      </span>
                    </>
                  ) : (
                    <>
                      US${PLANS.pro_15h.priceUsdMonthly}{" "}
                      <span className="text-xs font-normal text-slate-300">
                        USD / mes
                      </span>
                    </>
                  )}
                </p>
                <p className="mt-2 text-xs text-brand-200/90">
                  {currency === "CLP"
                    ? "Pago mensual vía Mercado Pago (Débito, CuentaRUT, Crédito o Saldo MP)."
                    : "Pago mensual vía Lemon Squeezy (Tarjetas internacionales, Apple Pay, PayPal)."}
                </p>
                <ul className="mt-6 space-y-2.5 text-xs text-slate-200">
                  {PLANS.pro_15h.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-brand-400 shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-brand-400 shrink-0" />
                    <span>Cancela en 1 clic sin permanencia</span>
                  </li>
                </ul>
              </div>
              <Link
                href="/billing"
                className="mt-7 w-full inline-flex items-center justify-center rounded-full bg-brand-600 hover:bg-brand-500 active:scale-[0.99] text-white text-xs font-semibold py-3 shadow-lg shadow-brand-600/35 transition-all"
              >
                Suscribirme a Pro 15h
              </Link>
            </SpotlightCard>
          </div>

          {/* 3. Equipos & Empresas */}
          <SpotlightCard
            reveal
            spotlightColor="rgba(52, 211, 153, 0.14)"
            className="rounded-3xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 p-7 flex flex-col justify-between transition-colors"
          >
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-400 mb-3">
                <Building2 className="w-4 h-4" />
                <span>Equipos & Organizaciones</span>
              </div>
              <h3 className="text-xl font-bold">Equipos & Empresas</h3>
              <p className="mt-2 text-3xl font-bold">
                A medida{" "}
                <span className="text-xs font-normal text-slate-400">
                  / desde 5 usuarios
                </span>
              </p>
              <p className="mt-2 text-xs text-slate-400">
                Para consultoras, equipos comerciales y áreas académicas con
                alto volumen de reuniones.
              </p>
              <ul className="mt-6 space-y-2.5 text-xs text-slate-300">
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Bolsas de horas ampliadas según tu operación</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Facturación en Chile (CLP) o internacional (USD)</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Onboarding guiado para tu equipo</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Soporte prioritario directo con DTI DuyvesTI</span>
                </li>
              </ul>
            </div>
            <a
              href="mailto:duyvesti@gmail.com?subject=Consulta%20DuyNote%20Equipos"
              className="mt-7 w-full inline-flex items-center justify-center rounded-full border border-slate-700 hover:bg-slate-800 active:scale-[0.99] text-white text-xs font-semibold py-3 transition-all"
            >
              Contactar para Equipos
            </a>
          </SpotlightCard>
        </div>
      </div>
    </section>
  );
}
