"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  CreditCard,
  FolderKanban,
  GitCompare,
  Mic,
  Monitor,
  Search,
  ShieldCheck,
  Sparkles,
  UserPlus,
  WifiOff,
} from "lucide-react";

type GuideId =
  | "cuenta-acceso"
  | "captura-audio"
  | "notas-diff"
  | "carpetas-planes";

interface GuideMeta {
  id: GuideId;
  step: string;
  title: string;
  shortDesc: string;
  keywords: string;
  icon: typeof UserPlus;
}

const GUIDES: GuideMeta[] = [
  {
    id: "cuenta-acceso",
    step: "Paso 1",
    title: "Crea tu cuenta y activa tus 60 min gratis",
    shortDesc:
      "Acceso inmediato en navegador con correo o Google, sin instalar nada ni configurar API Keys.",
    keywords:
      "cuenta registro iniciar sesion google cognito gratis 60 minutos navegador web sin instalar api keys",
    icon: UserPlus,
  },
  {
    id: "captura-audio",
    step: "Paso 2",
    title: "Graba Micrófono o Reuniones (Meet / Zoom / Teams)",
    shortDesc:
      "Cómo elegir Micrófono vs Mic + Pestaña, Wake Lock móvil y cola resiliente IndexedDB.",
    keywords:
      "grabar microfono pestana google meet zoom teams sin bots wake lock movil offline indexeddb s3 efimero",
    icon: Mic,
  },
  {
    id: "notas-diff",
    step: "Paso 3",
    title: "Notas Inteligentes en Vivo y Visor Diff",
    shortDesc:
      "Combina tus apuntes previos con las 4 plantillas IA, streaming en tiempo real y transcripción.",
    keywords:
      "notas inteligentes plantillas reunion clase apuntes dictado streaming sse diff revisiones transcripcion literal tareas",
    icon: Sparkles,
  },
  {
    id: "carpetas-planes",
    step: "Paso 4",
    title: "Carpetas, Cuota Mensual y Suscripción Pro",
    shortDesc:
      "Ordena tus notas en carpetas, revisa tu consumo y amplía a 15h/mes con Mercado Pago o Lemon Squeezy.",
    keywords:
      "carpetas ordenar cuota consumo mensual 80% margen gracia 10 minutos plan pro 15h 900 minutos mercado pago lemon squeezy suscripcion",
    icon: FolderKanban,
  },
];

export function InteractiveManual() {
  const [activeGuide, setActiveGuide] = useState<GuideId>("cuenta-acceso");
  const [query, setQuery] = useState("");

  const filteredGuides = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return GUIDES;
    return GUIDES.filter(
      (g) =>
        g.title.toLowerCase().includes(q) ||
        g.shortDesc.toLowerCase().includes(q) ||
        g.keywords.includes(q)
    );
  }, [query]);

  return (
    <section id="como-funciona" className="py-20 sm:py-28 bg-white">
      {/* Anchor compatibility bridge for #manual */}
      <div id="manual" className="scroll-mt-24" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Header + Search Bar */}
        <div
          data-reveal
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12"
        >
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-brand-600 mb-3">
              Centro Interactivo · DuyNote Cloud
            </p>
            <h2 className="text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-slate-950 leading-[1.1]">
              Cómo funciona en 4 pasos simples.
            </h2>
            <p className="mt-3 text-base sm:text-lg text-slate-600">
              Desde que abres el navegador hasta que compartes tu minuta con
              tareas listas: sin descargas, sin bots en la llamada y sin
              configuraciones técnicas.
            </p>
          </div>

          {/* Search Filter */}
          <div className="w-full lg:w-80">
            <label htmlFor="manual-search" className="sr-only">
              Buscar en la guía de DuyNote Cloud
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="manual-search"
                type="search"
                value={query}
                onChange={(e) => {
                  const val = e.target.value;
                  setQuery(val);
                  const q = val.trim().toLowerCase();
                  if (q) {
                    const match = GUIDES.find(
                      (g) =>
                        g.title.toLowerCase().includes(q) ||
                        g.shortDesc.toLowerCase().includes(q) ||
                        g.keywords.includes(q)
                    );
                    if (match) setActiveGuide(match.id);
                  }
                }}
                placeholder="Buscar: Meet, Diff, Mercado Pago, cuota..."
                className="w-full rounded-2xl bg-apple-gray border border-slate-200 pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-600 focus:bg-white transition-all"
              />
            </div>
          </div>
        </div>

        {/* Interactive Layout: Left Step Selector + Right Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Guide Selector List */}
          <div className="lg:col-span-4 space-y-2 lg:sticky lg:top-20">
            {filteredGuides.length === 0 ? (
              <div className="p-5 rounded-2xl bg-apple-gray border border-slate-200 text-sm text-slate-600">
                No encontramos un paso con “{query}”.{" "}
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="text-brand-600 font-semibold underline"
                >
                  Mostrar todos los pasos
                </button>
              </div>
            ) : (
              filteredGuides.map((g) => {
                const Icon = g.icon;
                const isSelected = activeGuide === g.id;
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setActiveGuide(g.id)}
                    className={`w-full text-left p-4 rounded-2xl border transition-all flex items-start gap-3.5 ${
                      isSelected
                        ? "bg-slate-950 text-white border-slate-950 shadow-md"
                        : "bg-apple-gray/70 hover:bg-apple-gray text-slate-800 border-slate-200/80"
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                        isSelected
                          ? "bg-brand-600 text-white"
                          : "bg-white text-brand-600 border border-slate-200"
                      }`}
                    >
                      <Icon className="w-[18px] h-[18px]" />
                    </div>
                    <div>
                      <div
                        className={`text-[11px] font-semibold uppercase tracking-wider ${
                          isSelected ? "text-brand-300" : "text-brand-600"
                        }`}
                      >
                        {g.step}
                      </div>
                      <div className="font-bold text-sm sm:text-base leading-snug mt-0.5">
                        {g.title}
                      </div>
                      <p
                        className={`text-xs mt-1 leading-relaxed ${
                          isSelected ? "text-slate-300" : "text-slate-500"
                        }`}
                      >
                        {g.shortDesc}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Guide Content Area */}
          <div className="lg:col-span-8 rounded-3xl bg-apple-gray/60 border border-slate-200/90 p-6 sm:p-9">
            {/* STEP 1 */}
            {activeGuide === "cuenta-acceso" && (
              <div className="space-y-6">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
                    Paso 1 · Inicio inmediato en la nube
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-bold text-slate-950 mt-1">
                    Crea tu cuenta y activa tus 60 minutos gratis
                  </h3>
                  <p className="mt-2 text-sm sm:text-base text-slate-600">
                    No necesitas descargar instaladores ni registrar tarjeta de
                    crédito para probar el flujo completo de DuyNote Cloud.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="rounded-2xl bg-white p-5 border border-slate-200">
                    <h4 className="font-bold text-slate-900 text-base">
                      Acceso seguro en segundos
                    </h4>
                    <ol className="mt-3 space-y-2 text-xs sm:text-sm text-slate-600 list-decimal list-inside">
                      <li>
                        Entra a{" "}
                        <Link
                          href="/login"
                          className="text-brand-600 font-semibold hover:underline"
                        >
                          Iniciar sesión / Crear cuenta
                        </Link>{" "}
                        desde tu navegador (Chrome, Edge o Safari).
                      </li>
                      <li>
                        Regístrate con tu correo electrónico o con tu cuenta de{" "}
                        <strong>Google</strong> mediante autenticación cifrada
                        en <strong>Amazon Cognito</strong>.
                      </li>
                      <li>
                        Recibes automáticamente tu cuota inicial de{" "}
                        <strong>60 minutos al mes</strong> con IA lista para
                        usar.
                      </li>
                    </ol>
                  </div>

                  <div className="rounded-2xl bg-white p-5 border border-slate-200">
                    <h4 className="font-bold text-slate-900 text-base">
                      Todo incluido desde el primer clic
                    </h4>
                    <ul className="mt-3 space-y-2 text-xs sm:text-sm text-slate-600">
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>
                          Sin crear cuentas externas ni pegar claves API.
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>
                          Funciona en <strong>Windows, macOS, Linux</strong> y
                          navegadores móviles.
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>
                          Tus carpetas y notas quedan sincronizadas en tu cuenta
                          privada.
                        </span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2 */}
            {activeGuide === "captura-audio" && (
              <div className="space-y-6">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
                    Paso 2 · Motor de captura resiliente
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-bold text-slate-950 mt-1">
                    Graba tu micrófono o reuniones online sin bots
                  </h3>
                  <p className="mt-2 text-sm sm:text-base text-slate-600">
                    Elige el modo de entrada directo desde la barra de grabación
                    de tu nota según el tipo de sesión:
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="rounded-2xl bg-white p-5 border border-slate-200 space-y-2">
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700 bg-brand-50 px-2.5 py-1 rounded-full">
                      <Monitor className="w-3.5 h-3.5" />
                      Modo Mic + Pestaña (Escritorio)
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      Ideal para <strong>Google Meet, Zoom Web o Teams</strong>.
                      Al elegir la pestaña de tu reunión en Chrome o Edge, marca
                      la casilla{" "}
                      <strong>“Compartir también el audio de la pestaña”</strong>
                      . DuyNote mezcla tu voz y la de los demás sin invitar bots
                      externos.
                    </p>
                  </div>

                  <div className="rounded-2xl bg-white p-5 border border-slate-200 space-y-2">
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-full">
                      <Mic className="w-3.5 h-3.5" />
                      Modo Micrófono (Presencial / Móvil)
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      Perfecto para clases, entrevistas o dictado rápido. En
                      móvil activa <strong>Screen Wake Lock</strong> para evitar
                      interrupciones mientras capturas tu voz.
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl bg-brand-50 border border-brand-200/80 p-5 flex items-start gap-3 text-xs sm:text-sm text-brand-950">
                  <WifiOff className="w-5 h-5 text-brand-700 shrink-0 mt-0.5" />
                  <div>
                    <strong>Respaldo automático en IndexedDB + S3 Efímero:</strong>{" "}
                    DuyNote divide el audio en segmentos limpios cada ~50
                    segundos, los resguarda primero en tu navegador por si cae
                    internet y elimina cada archivo de Amazon S3 apenas termina
                    de transcribirlo.
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3 */}
            {activeGuide === "notas-diff" && (
              <div className="space-y-6">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
                    Paso 3 · Redacción IA en streaming y auditoría
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-bold text-slate-950 mt-1">
                    Notas Inteligentes en vivo con control total
                  </h3>
                </div>

                <div className="space-y-4">
                  <div className="rounded-2xl bg-white p-5 border border-slate-200">
                    <h4 className="font-bold text-slate-900">
                      1. Escribe tus apuntes base + elige una plantilla
                    </h4>
                    <p className="mt-1.5 text-sm text-slate-600">
                      Anota nombres, montos o ideas clave antes o mientras
                      grabas. Selecciona entre <strong>Reunión</strong>,{" "}
                      <strong>Clase</strong>, <strong>Apuntes</strong> o{" "}
                      <strong>Dictado limpio</strong>.
                    </p>
                  </div>

                  <div className="rounded-2xl bg-white p-5 border border-slate-200">
                    <h4 className="font-bold text-slate-900 flex items-center gap-2">
                      <GitCompare className="w-4 h-4 text-brand-600" />
                      2. Revisa en Streaming, Diff y Transcripción
                    </h4>
                    <p className="mt-1.5 text-sm text-slate-600">
                      Al detener la grabación, la Nota Inteligente se redacta en
                      vivo integrando tus apuntes con lo conversado. Luego
                      puedes alternar entre:
                    </p>
                    <ul className="mt-2.5 space-y-1.5 text-sm text-slate-700">
                      <li>
                        • <strong>Nota Inteligente:</strong> lectura limpia con
                        casillas de tareas clicables{" "}
                        <code className="px-1 bg-slate-100 rounded text-xs">
                          - [ ]
                        </code>
                        .
                      </li>
                      <li>
                        • <strong>Diff:</strong> compara exactamente qué agregó
                        la IA respecto a tus apuntes previos.
                      </li>
                      <li>
                        • <strong>Transcripción:</strong> texto literal ordenado
                        de toda la reunión para verificar citas textuales.
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 4 */}
            {activeGuide === "carpetas-planes" && (
              <div className="space-y-6">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
                    Paso 4 · Organización y planes flexibles
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-bold text-slate-950 mt-1">
                    Ordena tus carpetas y gestiona tu cuota mensual
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="rounded-2xl bg-white p-5 border border-slate-200">
                    <h4 className="font-bold text-slate-900">
                      Carpetas y notas siempre en orden
                    </h4>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                      Crea carpetas por cliente, ramo o proyecto, asigna o mueve
                      notas sueltas en un clic desde el editor y encuentra
                      cualquier acuerdo con la búsqueda instantánea en la nube.
                    </p>
                  </div>

                  <div className="rounded-2xl bg-white p-5 border border-slate-200">
                    <h4 className="font-bold text-slate-900 flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-brand-600" />
                      Suscripción clara sin sorpresas
                    </h4>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                      Tu barra superior muestra los minutos consumidos del mes y
                      avisa al llegar al 80% (con 10 min de gracia para no
                      cortar una reunión). Cuando necesites más capacidad, pasa
                      a <strong>DuyNote Pro 15h</strong> con{" "}
                      <strong>Mercado Pago (Chile)</strong> o{" "}
                      <strong>Lemon Squeezy (Internacional)</strong>.
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl bg-slate-950 text-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <ShieldCheck className="w-5 h-5 text-brand-400 shrink-0 mt-0.5" />
                    <div className="text-xs sm:text-sm text-slate-300">
                      <strong className="text-white">
                        Cancela cuando quieras:
                      </strong>{" "}
                      sin contratos de permanencia ni cobros ocultos. Conservas
                      tus notas y transcripciones en todo momento.
                    </div>
                  </div>
                  <a
                    href="#precios"
                    className="shrink-0 inline-flex items-center justify-center rounded-full bg-brand-600 hover:bg-brand-500 text-white text-xs font-semibold px-4 py-2 transition-colors"
                  >
                    Ver planes →
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
