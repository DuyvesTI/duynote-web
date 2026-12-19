import {
  Cloud,
  FileText,
  Gauge,
  GitCompare,
  Monitor,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  WifiOff,
  Zap,
} from "lucide-react";
import { SpotlightCard } from "@/components/ui/SpotlightCard";

export function BentoFeatures() {
  return (
    <section
      id="funciones"
      className="py-20 sm:py-28 bg-apple-gray dark:bg-[#0B0D12] transition-colors duration-300"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div data-reveal className="max-w-3xl mb-14">
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-600 dark:text-brand-400 mb-3">
            Diseñado para reuniones y estudio real
          </p>
          <h2 className="text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-slate-950 dark:text-white leading-[1.1]">
            Todo el poder de la IA en la nube.
            <br />
            <span className="text-slate-500 dark:text-slate-400">
              Cero configuración técnica.
            </span>
          </h2>
          <p className="mt-4 text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
            Olvídate de crear claves API, instalar extensiones invasivas o tomar
            apuntes desesperadamente mientras intentas participar en la
            conversación.
          </p>
        </div>

        {/* Asymmetric Bento Grid with SpotlightCard */}
        <div className="grid grid-cols-1 md:grid-cols-6 lg:grid-cols-12 gap-5">
          {/* Card 1: Meet, Zoom & Teams without bots (7 cols) */}
          <SpotlightCard
            reveal
            className="md:col-span-6 lg:col-span-7 rounded-3xl bg-white dark:bg-[#11141D] p-7 sm:p-8 border border-slate-200/80 dark:border-white/10 shadow-apple hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between"
          >
            <div>
              <div className="w-11 h-11 rounded-2xl bg-brand-50 dark:bg-brand-500/15 border border-brand-100 dark:border-brand-400/25 flex items-center justify-center text-brand-600 dark:text-brand-400 mb-5">
                <Monitor className="w-5 h-5" />
              </div>
              <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
                Captura Meet, Zoom y Teams sin bots intrusivos
              </h3>
              <p className="mt-2.5 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                Mezcla en tiempo real tu micrófono y el audio de la pestaña del
                navegador (
                <strong className="text-slate-900 dark:text-white">
                  Mic + Pestaña
                </strong>
                ). Nadie en la videollamada verá entrar un “asistente robot”
                incómodo a la sala.
              </p>
            </div>

            <div className="mt-6 rounded-2xl bg-slate-50 dark:bg-black/35 border border-slate-200/80 dark:border-white/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-xs font-medium text-slate-700 dark:text-slate-300">
                <Cloud className="w-4 h-4 text-brand-600 dark:text-brand-400 shrink-0" />
                <span>
                  Mezcla de audio Web en vivo a{" "}
                  <strong className="text-slate-900 dark:text-white">
                    96 kbps
                  </strong>{" "}
                  con continuidad contextual entre segmentos
                </span>
              </div>
              <span className="text-[11px] font-mono px-2.5 py-1 rounded-md bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-300 shrink-0">
                Sin bots en sala
              </span>
            </div>
          </SpotlightCard>

          {/* Card 2: Managed Cloud AI Included (5 cols, Dark Highlight) */}
          <SpotlightCard
            reveal
            spotlightColor="rgba(96, 165, 250, 0.2)"
            className="md:col-span-6 lg:col-span-5 rounded-3xl bg-slate-950 text-white p-7 sm:p-8 border border-slate-800 dark:border-white/15 shadow-apple-dark hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-16 -right-16 w-48 h-48 rounded-full bg-brand-600/30 blur-3xl"
            />
            <div>
              <div className="w-11 h-11 rounded-2xl bg-brand-500/20 border border-brand-400/30 flex items-center justify-center text-brand-300 mb-5">
                <Zap className="w-5 h-5" />
              </div>
              <h3 className="text-xl sm:text-2xl font-bold tracking-tight">
                IA Cloud incluida desde el primer segundo
              </h3>
              <p className="mt-2.5 text-sm text-slate-300 leading-relaxed">
                Inicia sesión y graba de inmediato. Incluye transcripción de
                alta fidelidad con{" "}
                <strong className="text-white">Whisper Large v3</strong> y
                redacción en streaming con{" "}
                <strong className="text-white">
                  fallback automático entre modelos
                </strong>
                .
              </p>
            </div>

            <div className="mt-6 flex flex-wrap gap-1.5 text-[11px] font-medium">
              {[
                "Whisper Large v3",
                "Streaming SSE en vivo",
                "Fallback multi-modelo",
                "Cero llaves API",
                "60 min/mes gratis",
              ].map((badge) => (
                <span
                  key={badge}
                  className="px-2.5 py-1 rounded-full bg-white/10 border border-white/10 text-slate-200"
                >
                  {badge}
                </span>
              ))}
            </div>
          </SpotlightCard>

          {/* Card 3: Zero-Retention Audio Privacy (4 cols) */}
          <SpotlightCard
            reveal
            className="md:col-span-3 lg:col-span-4 rounded-3xl bg-white dark:bg-[#11141D] p-7 border border-slate-200/80 dark:border-white/10 shadow-apple hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between"
          >
            <div>
              <div className="w-10 h-10 rounded-2xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-100 dark:border-emerald-400/25 flex items-center justify-center text-emerald-600 dark:text-emerald-400 mb-4">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-lg sm:text-xl font-bold tracking-tight text-slate-950 dark:text-white">
                Privacidad Zero-Retention en Audio
              </h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Cada fragmento viaja cifrado directo a Amazon S3, se transcribe
                y se{" "}
                <strong className="text-slate-900 dark:text-white">
                  elimina de inmediato
                </strong>{" "}
                tras procesarse, con regla de expiración máxima de 24 horas.
              </p>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 dark:border-white/10 text-xs text-emerald-700 dark:text-emerald-400 font-semibold flex items-center gap-1.5">
              <Trash2 className="w-3.5 h-3.5" />
              <span>Borrado automático post-transcripción</span>
            </div>
          </SpotlightCard>

          {/* Card 4: Live Streaming + Diff Review (4 cols) */}
          <SpotlightCard
            reveal
            className="md:col-span-3 lg:col-span-4 rounded-3xl bg-white dark:bg-[#11141D] p-7 border border-slate-200/80 dark:border-white/10 shadow-apple hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between"
          >
            <div>
              <div className="w-10 h-10 rounded-2xl bg-sky-50 dark:bg-sky-500/15 border border-sky-100 dark:border-sky-400/25 flex items-center justify-center text-sky-600 dark:text-sky-400 mb-4">
                <GitCompare className="w-5 h-5" />
              </div>
              <h3 className="text-lg sm:text-xl font-bold tracking-tight text-slate-950 dark:text-white">
                Escritura en vivo + Visor Diff seguro
              </h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Mira cómo tu minuta se redacta en tiempo real al finalizar.
                Nunca sobrescribe tus apuntes previos a ciegas: audita adiciones
                en el visor{" "}
                <strong className="text-slate-900 dark:text-white">Diff</strong>{" "}
                y consulta la transcripción literal.
              </p>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 dark:border-white/10 flex items-center gap-2 text-xs font-semibold text-brand-700 dark:text-brand-400">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Historial de revisiones guardado</span>
            </div>
          </SpotlightCard>

          {/* Card 5: 4 Plantillas de Estudio y Trabajo (4 cols) */}
          <SpotlightCard
            reveal
            className="md:col-span-3 lg:col-span-4 rounded-3xl bg-white dark:bg-[#11141D] p-7 border border-slate-200/80 dark:border-white/10 shadow-apple hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between"
          >
            <div>
              <div className="w-10 h-10 rounded-2xl bg-amber-50 dark:bg-amber-500/15 border border-amber-100 dark:border-amber-400/25 flex items-center justify-center text-amber-600 dark:text-amber-400 mb-4">
                <FileText className="w-5 h-5" />
              </div>
              <h3 className="text-lg sm:text-xl font-bold tracking-tight text-slate-950 dark:text-white">
                4 Plantillas inteligentes listas para usar
              </h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Elige en un toque cómo estructurar tu voz:{" "}
                <strong className="text-slate-900 dark:text-white">
                  Reunión
                </strong>
                ,{" "}
                <strong className="text-slate-900 dark:text-white">
                  Clase
                </strong>
                ,{" "}
                <strong className="text-slate-900 dark:text-white">
                  Apuntes
                </strong>{" "}
                o{" "}
                <strong className="text-slate-900 dark:text-white">
                  Dictado limpio
                </strong>
                , extrayendo acuerdos y tareas interactivas{" "}
                <code className="px-1 py-0.5 bg-slate-100 dark:bg-white/10 rounded text-xs">
                  - [ ]
                </code>
                .
              </p>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 dark:border-white/10 flex flex-wrap gap-1.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
              <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-white/10">
                Reunión
              </span>
              <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-white/10">
                Clase
              </span>
              <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-white/10">
                Apuntes
              </span>
              <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-white/10">
                Dictado limpio
              </span>
            </div>
          </SpotlightCard>

          {/* Card 6: Resiliencia Offline IndexedDB + Organización Cloud (8 cols) */}
          <SpotlightCard
            reveal
            className="md:col-span-6 lg:col-span-8 rounded-3xl bg-white dark:bg-[#11141D] p-7 sm:p-8 border border-slate-200/80 dark:border-white/10 shadow-apple hover:-translate-y-0.5 transition-all duration-300 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6"
          >
            <div className="max-w-xl">
              <div className="flex items-center gap-2.5 mb-3">
                <span className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-100 dark:border-indigo-400/25 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                  <WifiOff className="w-5 h-5" />
                </span>
                <span className="w-10 h-10 rounded-2xl bg-slate-100 dark:bg-white/10 border border-slate-200 dark:border-white/15 flex items-center justify-center text-slate-700 dark:text-slate-300">
                  <Search className="w-5 h-5" />
                </span>
              </div>
              <h3 className="text-lg sm:text-xl font-bold tracking-tight text-slate-950 dark:text-white">
                Resiliencia ante cortes de Wi-Fi + Organización Cloud
              </h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Cada segmento de 50 segundos se respalda primero en{" "}
                <code className="px-1 bg-slate-100 dark:bg-white/10 rounded text-xs">
                  IndexedDB
                </code>{" "}
                y se reintenta automáticamente si cae internet. Tus notas
                quedan sincronizadas en carpetas con colores y búsqueda
                Full-Text en la nube.
              </p>
            </div>

            <div className="shrink-0 w-full sm:w-56 rounded-2xl bg-slate-50 dark:bg-black/35 border border-slate-200/80 dark:border-white/10 p-3.5 text-xs text-slate-800 dark:text-slate-200 space-y-1.5">
              <div className="font-bold text-slate-950 dark:text-white">
                Cola resiliente activa
              </div>
              <div className="text-emerald-700 dark:text-emerald-400 font-medium">
                ✓ Bloque 1 transcrito y purgado
              </div>
              <div className="text-emerald-700 dark:text-emerald-400 font-medium">
                ✓ Bloque 2 transcrito y purgado
              </div>
              <div className="text-brand-700 dark:text-brand-400 font-medium">
                ↻ Bloque 3 sincronizando...
              </div>
            </div>
          </SpotlightCard>

          {/* Card 7: Quota Transparency & Grace Margin (4 cols) */}
          <SpotlightCard
            reveal
            className="md:col-span-6 lg:col-span-4 rounded-3xl bg-white dark:bg-[#11141D] p-7 border border-slate-200/80 dark:border-white/10 shadow-apple hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between"
          >
            <div>
              <div className="w-10 h-10 rounded-2xl bg-brand-50 dark:bg-brand-500/15 border border-brand-100 dark:border-brand-400/25 flex items-center justify-center text-brand-600 dark:text-brand-400 mb-4">
                <Gauge className="w-5 h-5" />
              </div>
              <h3 className="text-lg sm:text-xl font-bold tracking-tight text-slate-950 dark:text-white">
                Cuota transparente con margen de gracia
              </h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Controla tus minutos en tiempo real con avisos preventivos al
                80% y un{" "}
                <strong className="text-slate-900 dark:text-white">
                  margen de gracia de 10 minutos
                </strong>{" "}
                para no cortar jamás una reunión que ya empezó.
              </p>
            </div>
            <div className="mt-5 pt-4 border-t border-slate-100 dark:border-white/10 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-medium tabular-nums">
              <span>Starter: 60 min/mes</span>
              <span className="text-brand-700 dark:text-brand-400 font-semibold">
                Pro: 900 min/mes
              </span>
            </div>
          </SpotlightCard>
        </div>
      </div>
    </section>
  );
}
