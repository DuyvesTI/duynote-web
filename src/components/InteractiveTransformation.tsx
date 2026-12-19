"use client";

import { useState } from "react";
import {
  BookOpen,
  Briefcase,
  Check,
  FileCheck2,
  MessageSquareShare,
  Mic,
  Sparkles,
} from "lucide-react";
import { SpotlightCard } from "@/components/ui/SpotlightCard";

type TemplateKey = "general" | "meeting" | "lecture" | "cleanDictation";

interface TemplateExample {
  key: TemplateKey;
  label: string;
  subtitle: string;
  icon: typeof Sparkles;
  quickNotes: string[];
  spokenAudio: string;
  duration: string;
  outputTitle: string;
  outputSections: { heading: string; bullets: string[] }[];
  outputTasks: string[];
  whatsappPreview: string;
}

const TEMPLATES: TemplateExample[] = [
  {
    key: "general",
    label: "Apuntes",
    subtitle: "Enriquece tus apuntes con ideas clave y tareas",
    icon: Sparkles,
    quickNotes: [
      "- Rediseño catálogo web ferretería",
      "- Preguntar por fotos de productos",
    ],
    spokenAudio:
      "“Eh... estuve hablando con Rodrigo sobre el catálogo de la ferretería. Me dijo que tienen unos 400 productos en Excel, así que conviene armar un importador limpio con actualización automática de inventario desde planilla CSV. Hay que pedirle el archivo mañana y definir los colores corporativos antes del viernes...”",
    duration: "01:18",
    outputTitle: "Catálogo Web Ferretería — Ideas y Próximos Pasos",
    outputSections: [
      {
        heading: "Ideas clave integradas",
        bullets: [
          "Rediseño del catálogo web para ~400 productos actuales en planilla Excel.",
          "Implementar importador directo con actualización automática de inventario desde planilla CSV.",
          "Coordinar entrega de fotografías de productos e identidad visual.",
        ],
      },
    ],
    outputTasks: [
      "Solicitar planilla CSV y fotos de productos a Rodrigo mañana",
      "Definir paleta de colores corporativos antes del viernes",
    ],
    whatsappPreview:
      "*Catálogo Web Ferretería — Ideas y Próximos Pasos*\n\n*Ideas clave integradas*\n• Rediseño del catálogo web para ~400 productos actuales en planilla Excel.\n• Implementar importador directo con actualización automática de inventario desde planilla CSV.\n\n*Tareas*\n☐ Solicitar planilla CSV y fotos de productos a Rodrigo mañana\n☐ Definir paleta de colores corporativos antes del viernes",
  },
  {
    key: "meeting",
    label: "Reunión",
    subtitle: "Resumen ejecutivo, acuerdos y tareas con casillas",
    icon: Briefcase,
    quickNotes: [
      "- Asisten: Camila (Operaciones) y Diego (TI)",
      "- Lanzamiento piloto: 15 de diciembre",
    ],
    spokenAudio:
      "“Bueno, cerrando la reunión con Camila y Diego: aprobamos salir con el piloto el 15 de diciembre. Operaciones validará los perfiles de usuario esta semana y TI dejará configurado el respaldo automático el miércoles. Con el cronograma de despliegue validado por ambos equipos, todo queda documentado...”",
    duration: "04:42",
    outputTitle: "Minuta de Reunión — Lanzamiento Piloto Operaciones",
    outputSections: [
      {
        heading: "Resumen ejecutivo y asistentes",
        bullets: [
          "Participantes: Camila (Operaciones) y Diego (TI).",
          "Se aprueba oficialmente la salida a producción del piloto para el 15 de diciembre.",
        ],
      },
      {
        heading: "Acuerdos cerrados",
        bullets: [
          "Cronograma de despliegue validado por Operaciones y TI con documentación entregable.",
        ],
      },
    ],
    outputTasks: [
      "Camila (Operaciones): Validar perfiles de acceso durante esta semana",
      "Diego (TI): Configurar respaldo automático el miércoles",
    ],
    whatsappPreview:
      "*Minuta de Reunión — Lanzamiento Piloto Operaciones*\n\n*Resumen ejecutivo y asistentes*\n• Participantes: Camila (Operaciones) y Diego (TI).\n• Salida a producción aprobada para el 15 de diciembre.\n\n*Compromisos*\n☐ Camila: Validar perfiles de acceso esta semana\n☐ Diego: Configurar respaldo automático el miércoles",
  },
  {
    key: "lecture",
    label: "Clase",
    subtitle: "Idea central, conceptos explicados y repaso",
    icon: BookOpen,
    quickNotes: [
      "- Índices B-Tree vs PostgreSQL Full-Text Search (GIN)",
      "- Entra en la prueba del martes",
    ],
    spokenAudio:
      "“...entonces recuerden para la prueba del martes: un índice B-Tree normal acelera búsquedas exactas o por prefijo, pero si buscan una palabra en medio de un párrafo largo hace un escaneo completo. En cambio PostgreSQL Full-Text Search con tsvector e índices GIN crea un índice invertido por tokens, permitiendo buscar dentro de miles de notas en milisegundos...”",
    duration: "12:05",
    outputTitle: "Bases de Datos — Índices B-Tree vs. Full-Text Search (GIN)",
    outputSections: [
      {
        heading: "Idea central de la clase",
        bullets: [
          "Diferencia de rendimiento entre árboles B-Tree tradicionales e índices invertidos GIN con tsvector en PostgreSQL.",
        ],
      },
      {
        heading: "Conceptos clave explicados",
        bullets: [
          "Índice B-Tree: Óptimo para igualdades, rangos numéricos y prefijos; lento al buscar palabras intermedias (requiere full scan).",
          "PostgreSQL Full-Text Search (tsvector + GIN): Construye un índice invertido por lexemas que localiza términos en textos extensos en milisegundos.",
        ],
      },
    ],
    outputTasks: [
      "Repasar ejemplos prácticos de índices GIN y tsvector para la prueba del martes",
    ],
    whatsappPreview:
      "*Bases de Datos — Índices B-Tree vs. Full-Text Search (GIN)*\n\n*Conceptos clave*\n• Índice B-Tree: Óptimo para rangos y prefijos.\n• Full-Text Search (tsvector + GIN): Índice invertido por lexemas para búsquedas instantáneas en texto largo.\n\n*Repaso*\n☐ Estudiar índices GIN y tsvector para la prueba del martes",
  },
  {
    key: "cleanDictation",
    label: "Dictado limpio",
    subtitle: "Limpia muletillas y puntuación manteniendo tus palabras",
    icon: FileCheck2,
    quickNotes: ["Estimado equipo:"],
    spokenAudio:
      "“eh hola a todos les escribo para confirmar que ya revisé el informe trimestral, este... quedaron súper bien los gráficos de ventas pero eh por favor corrijamos la tabla de la página cuatro antes de mandarlo al directorio mañana a primera hora muchas gracias”",
    duration: "00:34",
    outputTitle: "Revisión de Informe Trimestral",
    outputSections: [
      {
        heading: "Texto depurado (fiel a tus palabras)",
        bullets: [
          "Estimado equipo: Hola a todos, les escribo para confirmar que ya revisé el informe trimestral. Quedaron muy bien los gráficos de ventas, pero por favor corrijamos la tabla de la página cuatro antes de enviarlo al directorio mañana a primera hora. Muchas gracias.",
        ],
      },
    ],
    outputTasks: [
      "Corregir tabla de la página 4 antes del envío matutino al directorio",
    ],
    whatsappPreview:
      "*Revisión de Informe Trimestral*\n\nEstimado equipo: Hola a todos, les escribo para confirmar que ya revisé el informe trimestral. Quedaron muy bien los gráficos de ventas, pero por favor corrijamos la tabla de la página cuatro antes de enviarlo al directorio mañana a primera hora. Muchas gracias.",
  },
];

export function InteractiveTransformation() {
  const [selected, setSelected] = useState<TemplateKey>("meeting");
  const [showWhatsapp, setShowWhatsapp] = useState(false);

  const active =
    TEMPLATES.find((t) => t.key === selected) ?? TEMPLATES[1];

  return (
    <section
      id="transformacion"
      className="py-20 sm:py-28 bg-apple-dark text-white relative overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-brand-600/15 blur-3xl"
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 relative">
        {/* Header */}
        <div data-reveal className="text-center max-w-3xl mx-auto mb-12">
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-400 mb-3">
            Antes y Después · Modo Oscuro Nativo
          </p>
          <h2 className="text-3xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.1]">
            Habla con naturalidad.
            <br />
            <span className="text-slate-400">
              Obtén documentos impecables.
            </span>
          </h2>
          <p className="mt-4 text-base sm:text-lg text-slate-300">
            Haz clic en cualquiera de las 4 plantillas reales de DuyNote y comprueba cómo combina tus apuntes rápidos con lo que dijiste en voz alta.
          </p>
        </div>

        {/* Template Selector Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 mb-10">
          {TEMPLATES.map((tpl) => {
            const Icon = tpl.icon;
            const isSelected = tpl.key === selected;
            return (
              <button
                key={tpl.key}
                type="button"
                onClick={() => {
                  setSelected(tpl.key);
                  setShowWhatsapp(false);
                }}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-semibold transition-all ${
                  isSelected
                    ? "bg-brand-600 text-white shadow-lg shadow-brand-600/30"
                    : "bg-apple-surface text-slate-300 border border-apple-darkBorder hover:border-slate-600 hover:text-white"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tpl.label}</span>
              </button>
            );
          })}
        </div>

        <p className="text-center text-xs text-slate-400 mb-8">
          Plantilla activa:{" "}
          <strong className="text-slate-200">{active.label}</strong> —{" "}
          {active.subtitle}
        </p>

        {/* Before / After Comparison Panels */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* BEFORE: Raw Voice + Quick Notes */}
          <SpotlightCard
            spotlightColor="rgba(148, 163, 184, 0.14)"
            className="lg:col-span-5 rounded-3xl bg-apple-surface border border-apple-darkBorder p-6 sm:p-7 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-5">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  1. Tu entrada sin filtro
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs font-mono text-sky-300 bg-sky-500/10 border border-sky-400/20 px-2.5 py-1 rounded-full">
                  <Mic className="w-3.5 h-3.5" />
                  {active.duration}
                </span>
              </div>

              <div className="mb-5">
                <div className="text-xs font-semibold text-slate-300 mb-2">
                  Apuntes rápidos escritos por ti:
                </div>
                <div className="rounded-2xl bg-black/40 border border-white/10 p-3.5 font-mono text-xs text-slate-200 space-y-1">
                  {active.quickNotes.map((line, i) => (
                    <div key={i}>{line}</div>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold text-slate-300 mb-2">
                  Lo que hablaste en el micrófono:
                </div>
                <blockquote className="rounded-2xl bg-black/40 border border-white/10 p-4 text-sm text-slate-300 italic leading-relaxed">
                  {active.spokenAudio}
                </blockquote>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-white/10 text-xs text-slate-400 flex items-center justify-between">
              <span>Muletillas y pausas detectadas</span>
              <span className="text-emerald-400 font-medium">
                Audio efímero purgado tras transcribir
              </span>
            </div>
          </SpotlightCard>

          {/* AFTER: Enriched Structured Note in Dark Mode */}
          <SpotlightCard
            spotlightColor="rgba(59, 130, 246, 0.2)"
            className="lg:col-span-7 rounded-3xl bg-gradient-to-b from-[#151923] to-[#10131A] border border-brand-500/30 p-6 sm:p-8 shadow-apple-dark flex flex-col justify-between"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-300 bg-brand-500/15 border border-brand-400/30 px-3 py-1 rounded-full">
                  <Sparkles className="w-3.5 h-3.5" />
                  2. Nota enriquecida en DuyNote ({active.label})
                </span>

                <button
                  type="button"
                  onClick={() => setShowWhatsapp((v) => !v)}
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border transition-colors ${
                    showWhatsapp
                      ? "bg-emerald-500 text-slate-950 border-emerald-400"
                      : "bg-white/5 text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/10"
                  }`}
                >
                  <MessageSquareShare className="w-3.5 h-3.5" />
                  <span>
                    {showWhatsapp
                      ? "Ver vista Markdown"
                      : "Ver cómo se envía a WhatsApp"}
                  </span>
                </button>
              </div>

              {!showWhatsapp ? (
                <div>
                  <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                    {active.outputTitle}
                  </h3>

                  <div className="mt-4 space-y-4">
                    {active.outputSections.map((sec, idx) => (
                      <div key={idx}>
                        <h4 className="text-sm font-bold text-brand-300 mb-1.5">
                          {sec.heading}
                        </h4>
                        <ul className="space-y-1.5 text-sm text-slate-200 leading-relaxed">
                          {sec.bullets.map((b, bIdx) => (
                            <li key={bIdx} className="flex items-start gap-2">
                              <span className="text-brand-400 font-bold mt-0.5">
                                •
                              </span>
                              <span>{b}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}

                    <div>
                      <h4 className="text-sm font-bold text-brand-300 mb-2">
                        Tareas extraídas automáticamente (- [ ])
                      </h4>
                      <div className="space-y-2">
                        {active.outputTasks.map((task, idx) => (
                          <div
                            key={idx}
                            className="flex items-start gap-2.5 p-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-slate-100"
                          >
                            <span className="mt-0.5 w-4 h-4 rounded border border-brand-400 flex items-center justify-center shrink-0">
                              <Check className="w-3 h-3 text-brand-400 opacity-70" />
                            </span>
                            <span>{task}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="text-xs font-semibold text-emerald-300 mb-2">
                    Vista previa exacta al pulsar “Enviar apuntes por WhatsApp / Chat”:
                  </div>
                  <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed bg-[#0B141A] text-emerald-50 border border-emerald-500/30 rounded-2xl p-5">
                    {active.whatsappPreview}
                  </pre>
                </div>
              )}
            </div>

            <div className="mt-6 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
              <span>Contraste optimizado en Modo Claro y Modo Oscuro</span>
              <span className="text-slate-300">
                Incluye visor Diff + Pila Deshacer multinivel
              </span>
            </div>
          </SpotlightCard>
        </div>
      </div>
    </section>
  );
}
