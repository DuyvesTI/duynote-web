"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Check,
  CheckCircle2,
  Clock,
  Cloud,
  GitCompare,
  Mic,
  Monitor,
  Pin,
  RotateCcw,
  Search,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from "lucide-react";

type DemoStage = "recording" | "streaming" | "diff";

export function HeroSection() {
  const [stage, setStage] = useState<DemoStage>("streaming");
  const [tasks, setTasks] = useState([
    {
      id: 1,
      text: "Enviar propuesta comercial actualizada al cliente el jueves",
      done: true,
    },
    {
      id: 2,
      text: "Validar accesos al entorno de pruebas con Operaciones",
      done: false,
    },
    {
      id: 3,
      text: "Compartir minuta ejecutiva y responsables con el equipo",
      done: false,
    },
  ]);

  const toggleTask = (id: number) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );
  };

  return (
    <section
      id="resumen"
      className="relative overflow-hidden pt-12 pb-20 sm:pt-20 sm:pb-28 bg-gradient-to-b from-white via-apple-gray/60 to-white"
    >
      {/* Subtle ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[420px] bg-gradient-to-tr from-brand-100/70 via-indigo-100/40 to-transparent blur-3xl -z-10"
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Hero Copy */}
        <div className="text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-50 border border-brand-200/80 text-brand-700 text-xs font-semibold tracking-wide mb-6 shadow-sm">
            <img
              src="/duynote-icon.png"
              alt=""
              width={18}
              height={18}
              className="w-[18px] h-[18px] rounded"
            />
            <span>DuyNote Cloud 2.0 · IA para Reuniones y Clases</span>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-[68px] font-bold tracking-[-0.035em] leading-[1.05] text-slate-950">
            Habla. Apunta.{" "}
            <span className="bg-gradient-to-r from-brand-600 via-blue-600 to-indigo-600 bg-clip-text text-transparent">
              DuyNote hace el resto.
            </span>
          </h1>

          <p className="mt-6 text-lg sm:text-xl text-slate-600 leading-relaxed font-normal max-w-2xl mx-auto">
            Captura tu micrófono o el audio de tus reuniones en{" "}
            <strong className="font-semibold text-slate-900">
              Google Meet, Zoom y Teams sin bots invasivos
            </strong>
            , transcribe con alta fidelidad y recibe{" "}
            <strong className="font-semibold text-slate-900">
              Notas Inteligentes en Markdown
            </strong>{" "}
            en vivo. Empieza hoy en la Web con{" "}
            <span className="text-slate-950 font-semibold">
              60 minutos gratis cada mes.
            </span>
          </p>

          {/* Dual Primary CTAs */}
          <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <Link
              href="/login"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-full bg-brand-600 hover:bg-brand-700 active:scale-[0.99] text-white font-semibold text-base px-7 py-3.5 shadow-lg shadow-brand-600/25 transition-all"
            >
              <Sparkles className="w-4 h-4" />
              <span>Empezar gratis en la Web</span>
            </Link>

            <a
              href="#precios"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-white hover:bg-slate-50 text-slate-900 font-semibold text-base px-7 py-3.5 border border-slate-300/90 shadow-sm transition-all"
            >
              <span>Ver planes y precios →</span>
            </a>
          </div>

          {/* Platform Pills */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-slate-500 font-medium">
            <span className="text-brand-700 font-semibold">
              Disponible hoy en Web (Escritorio y Móvil)
            </span>
            <span className="text-slate-300">•</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3 h-3 text-slate-400" />
              Apps nativas Android, iOS y Windows (Próximos lanzamientos)
            </span>
            <span className="text-slate-300">•</span>
            <span className="text-emerald-700 font-semibold">
              60 min/mes gratis incluidos
            </span>
          </div>
        </div>

        {/* Interactive Stage Switcher */}
        <div className="mt-12 sm:mt-16">
          <div className="flex flex-wrap items-center justify-center gap-2 mb-5">
            <span className="text-xs font-medium text-slate-500 mr-1">
              Explora la interfaz en vivo:
            </span>
            {(
              [
                {
                  id: "recording",
                  label: "1. Grabando Mic + Pestaña",
                  icon: Mic,
                },
                {
                  id: "streaming",
                  label: "2. Nota Inteligente en vivo",
                  icon: Sparkles,
                },
                {
                  id: "diff",
                  label: "3. Visor Diff y Transcripción",
                  icon: GitCompare,
                },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = stage === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStage(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                    active
                      ? "bg-slate-900 text-white shadow-sm"
                      : "bg-white text-slate-600 border border-slate-200 hover:border-slate-300 hover:text-slate-900"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Dual Hardware Mockup: Desktop Web App Window + Mobile Web Companion */}
          <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
            {/* Desktop DuyNote Cloud Window */}
            <div className="lg:col-span-8 rounded-3xl bg-white border border-slate-200/90 shadow-apple-lg overflow-hidden">
              {/* Window Top Bar */}
              <div className="bg-slate-50 border-b border-slate-200/80 px-4 py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-rose-400" />
                  <span className="w-3 h-3 rounded-full bg-amber-400" />
                  <span className="w-3 h-3 rounded-full bg-emerald-400" />
                  <span className="ml-2 text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                    <img
                      src="/duynote-icon.png"
                      alt=""
                      className="w-4 h-4 rounded"
                    />
                    DuyNote Cloud
                  </span>
                </div>

                <div className="hidden sm:flex items-center gap-1.5 bg-white border border-slate-200 rounded-lg px-2.5 py-1 text-[11px] text-slate-400 w-56">
                  <Search className="w-3.5 h-3.5 text-slate-400" />
                  <span>Buscar en notas y transcripciones...</span>
                </div>

                <div className="flex items-center gap-1.5 text-[11px] font-medium">
                  <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200/70">
                    <Monitor className="w-3 h-3" />
                    Mic + Pestaña · Meet
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-brand-50 text-brand-700 border border-brand-200/70">
                    Plantilla: Reunión
                  </span>
                </div>
              </div>

              {/* App Split Body */}
              <div className="grid grid-cols-1 sm:grid-cols-12 min-h-[370px]">
                {/* Left Sidebar: Cloud Folders & Notes */}
                <div className="hidden sm:flex sm:col-span-4 border-r border-slate-100 bg-slate-50/60 p-3.5 flex-col justify-between">
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
                      Mis carpetas
                    </div>
                    <ul className="space-y-1 text-xs font-medium">
                      <li className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-brand-50/90 text-brand-700">
                        <span className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full bg-[#2563EB]" />
                          Trabajo & Clientes
                        </span>
                        <span className="text-[11px]">8</span>
                      </li>
                      <li className="flex items-center justify-between px-2.5 py-1.5 rounded-lg text-slate-600">
                        <span className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full bg-[#7C3AED]" />
                          Universidad
                        </span>
                        <span className="text-[11px] text-slate-400">14</span>
                      </li>
                      <li className="flex items-center justify-between px-2.5 py-1.5 rounded-lg text-slate-600">
                        <span className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full bg-[#059669]" />
                          Ideas Personales
                        </span>
                        <span className="text-[11px] text-slate-400">5</span>
                      </li>
                    </ul>

                    <div className="mt-5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
                      Notas fijadas
                    </div>
                    <div className="p-2.5 rounded-xl bg-white border border-brand-200 shadow-sm">
                      <div className="flex items-center justify-between text-xs font-semibold text-slate-900">
                        <span className="truncate">Reunión Kickoff Portal</span>
                        <Pin className="w-3 h-3 text-brand-600 shrink-0" />
                      </div>
                      <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">
                        Acuerdos de lanzamiento Q1, presupuesto aprobado y responsables...
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-200/70 flex items-center justify-between text-[11px] text-slate-500">
                    <span className="flex items-center gap-1">
                      <Cloud className="w-3.5 h-3.5 text-brand-600" />
                      Sincronizado
                    </span>
                    <span>S3 Audio Efímero</span>
                  </div>
                </div>

                {/* Right Pane: Editor / Live Streaming / Diff */}
                <div className="sm:col-span-8 p-5 flex flex-col justify-between bg-white">
                  {stage === "recording" && (
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-full">
                          Tus apuntes rápidos (se conservan íntegros)
                        </span>
                        <span className="text-xs font-mono text-rose-600 font-semibold">
                          ● REC 02:14
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-slate-900">
                        Reunión Kickoff — Portal Comercial Q1
                      </h3>
                      <div className="mt-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs text-slate-700 space-y-1.5">
                        <p>- Cliente aprueba alcance fase 1 y fecha piloto</p>
                        <p>- Entregar propuesta comercial actualizada el jueves</p>
                        <p className="text-brand-600 animate-pulse">
                          ▍ Mezclando tu micrófono + audio de Google Meet sin bots...
                        </p>
                      </div>
                      <p className="mt-3 text-xs text-slate-500 leading-relaxed">
                        Anota ideas clave antes o durante la llamada. Al detener, DuyNote fusiona tu voz y la del equipo con tus apuntes sin borrar nada.
                      </p>
                    </div>
                  )}

                  {stage === "streaming" && (
                    <div>
                      {/* Enrichment Review Bar */}
                      <div className="mb-3.5 p-2 rounded-xl bg-brand-50/90 border border-brand-200 flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-800">
                          <Sparkles className="w-3.5 h-3.5 text-brand-600" />
                          Nota Inteligente generada en vivo · Whisper v3 + IA Cloud
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setStage("diff")}
                            className="px-2.5 py-1 rounded-lg bg-white border border-brand-200 text-[11px] font-semibold text-brand-700 hover:bg-brand-100/50 transition-colors"
                          >
                            Ver Diff / Transcripción
                          </button>
                          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-brand-600 text-white text-[11px] font-semibold">
                            <Check className="w-3 h-3" />
                            Guardada
                          </span>
                          <span
                            title="Historial de revisiones"
                            className="p-1 rounded-lg bg-white border border-slate-200 text-slate-600"
                          >
                            <RotateCcw className="w-3 h-3" />
                          </span>
                        </div>
                      </div>

                      <h3 className="text-lg font-bold text-slate-900">
                        Reunión Kickoff — Portal Comercial Q1
                      </h3>
                      <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                        <strong className="text-slate-900">Resumen ejecutivo:</strong>{" "}
                        Se validó el alcance de la fase 1 con Operaciones y el cronograma de salida a piloto para este mes, definiendo responsables y fechas de entrega.
                      </p>

                      <div className="mt-3">
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                          Tareas interactivas (haz clic para probar)
                        </div>
                        <div className="space-y-1.5">
                          {tasks.map((t) => (
                            <button
                              key={t.id}
                              type="button"
                              onClick={() => toggleTask(t.id)}
                              className="w-full text-left flex items-start gap-2.5 p-2 rounded-lg hover:bg-slate-50 border border-transparent hover:border-slate-200/80 transition-colors"
                            >
                              <span
                                className={`mt-0.5 w-4 h-4 rounded flex items-center justify-center border transition-colors shrink-0 ${
                                  t.done
                                    ? "bg-brand-600 border-brand-600 text-white"
                                    : "border-slate-300 bg-white"
                                }`}
                              >
                                {t.done && <Check className="w-3 h-3" />}
                              </span>
                              <span
                                className={`text-xs ${
                                  t.done
                                    ? "line-through text-slate-400"
                                    : "text-slate-800 font-medium"
                                }`}
                              >
                                {t.text}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {stage === "diff" && (
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                          <GitCompare className="w-4 h-4 text-brand-600" />
                          Comparador seguro de cambios (Diff + Transcripción)
                        </span>
                        <button
                          type="button"
                          onClick={() => setStage("streaming")}
                          className="text-xs font-semibold text-brand-600 hover:underline"
                        >
                          ← Volver a la nota
                        </button>
                      </div>

                      <div className="space-y-2 text-xs font-mono bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                        <div className="text-slate-600">
                          • Cliente aprueba alcance fase 1 y fecha piloto{" "}
                          <span className="text-[10px] font-sans px-1.5 py-0.5 rounded bg-slate-200 text-slate-700">
                            Apunte tuyo conservado
                          </span>
                        </div>
                        <div className="bg-emerald-50 text-emerald-900 px-2 py-1 rounded border-l-2 border-emerald-500">
                          + Resumen ejecutivo de acuerdos y cronograma Q1
                        </div>
                        <div className="bg-emerald-50 text-emerald-900 px-2 py-1 rounded border-l-2 border-emerald-500">
                          + - [ ] Validar accesos al entorno de pruebas con Operaciones
                        </div>
                      </div>

                      <div className="mt-3 p-3 rounded-xl bg-slate-100/80 text-[11px] text-slate-600">
                        <strong className="text-slate-800">
                          Transcripción literal guardada:
                        </strong>{" "}
                        “...entonces quedamos en enviar la propuesta comercial actualizada el jueves y que Operaciones valide los accesos al entorno de pruebas antes de cerrar...”
                      </div>
                    </div>
                  )}

                  {/* Bottom Recording / Audio Bar */}
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-slate-950 flex items-center justify-center gap-0.5 px-1.5">
                        <span className="w-1 bg-sky-400 rounded-full voice-bar-1" />
                        <span className="w-1 bg-cyan-300 rounded-full voice-bar-2" />
                        <span className="w-1 bg-blue-400 rounded-full voice-bar-3" />
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-slate-900">
                          Captura Web 96 kbps · Micrófono + Pestaña
                        </div>
                        <div className="text-[11px] text-slate-500">
                          Privacidad Zero-Retention: audio purgado de S3 tras transcribir
                        </div>
                      </div>
                    </div>

                    <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Sincronizado
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Mobile Web Companion Card: Resilient Browser Capture */}
            <div className="lg:col-span-4 rounded-3xl bg-apple-dark text-white p-6 shadow-apple-dark border border-slate-800 relative overflow-hidden">
              <div
                aria-hidden="true"
                className="absolute -top-20 -right-20 w-52 h-52 rounded-full bg-brand-600/30 blur-3xl"
              />
              <div className="flex items-center justify-between text-xs text-slate-400 mb-5">
                <span className="inline-flex items-center gap-1.5 font-medium text-slate-300">
                  <Smartphone className="w-3.5 h-3.5 text-brand-400" />
                  Web Móvil · Wake Lock activo
                </span>
                <span>En vivo</span>
              </div>

              <div className="text-center py-3">
                <div className="text-2xl font-semibold tracking-tight text-white">
                  Reunión presencial
                </div>
                <div className="text-xs text-slate-400 mt-1">
                  Capturando desde tu navegador móvil sin instalar nada
                </div>
              </div>

              {/* Active Recording Status Pill */}
              <div className="mt-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <img
                      src="/duynote-icon.png"
                      alt=""
                      className="w-10 h-10 rounded-xl shadow"
                    />
                    <div>
                      <div className="text-xs font-semibold text-white">
                        DuyNote Cloud · Grabando
                      </div>
                      <div className="text-[11px] text-slate-300 mt-0.5">
                        Segmento 3 transcrito · 14:38
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-0.5 h-6 px-2 rounded-full bg-slate-950/80 border border-white/10">
                    <span className="w-1 bg-sky-400 rounded-full voice-bar-1" />
                    <span className="w-1 bg-cyan-300 rounded-full voice-bar-2" />
                    <span className="w-1 bg-blue-400 rounded-full voice-bar-3" />
                  </div>
                </div>
              </div>

              <ul className="mt-5 space-y-2 text-xs text-slate-300">
                <li className="flex items-center gap-2">
                  <ShieldCheck className="w-3.5 h-3.5 text-brand-400 shrink-0" />
                  <span>
                    <strong>Screen Wake Lock</strong> + cola <strong>IndexedDB</strong>: si cae la señal móvil, tus fragmentos se reintentan solos al volver.
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-brand-400 shrink-0" />
                  <span>
                    Apps nativas para <strong>Android, iOS y Windows</strong> llegarán próximamente sincronizadas con tu misma cuenta.
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
