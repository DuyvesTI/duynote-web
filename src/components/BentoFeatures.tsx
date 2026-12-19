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

export function BentoFeatures() {
  return (
    <section id="funciones" className="py-20 sm:py-28 bg-apple-gray">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div data-reveal className="max-w-3xl mb-14">
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-600 mb-3">
            Diseñado para reuniones y estudio real
          </p>
          <h2 className="text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-slate-950 leading-[1.1]">
            Todo el poder de la IA en la nube.
            <br />
            <span className="text-slate-500">Cero configuración técnica.</span>
          </h2>
          <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed">
            Olvídate de crear claves API, instalar extensiones invasivas o tomar
            apuntes desesperadamente mientras intentas participar en la
            conversación.
          </p>
        </div>

        {/* Asymmetric Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-6 lg:grid-cols-12 gap-5">
          {/* Card 1: Meet, Zoom & Teams without bots (7 cols) */}
          <div
            data-reveal
            className="md:col-span-6 lg:col-span-7 rounded-3xl bg-white p-7 sm:p-8 border border-slate-200/80 shadow-apple flex flex-col justify-between"
          >
            <div>
              <div className="w-11 h-11 rounded-2xl bg-brand-50 border border-brand-100 flex items-center justify-center text-brand-600 mb-5">
                <Monitor className="w-5 h-5" />
              </div>
              <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-950">
                Captura Meet, Zoom y Teams sin bots intrusivos
              </h3>
              <p className="mt-2.5 text-sm sm:text-base text-slate-600 leading-relaxed">
                Mezcla en tiempo real tu micrófono y el audio de la pestaña del
                navegador (<strong className="text-slate-900">Mic + Pestaña</strong>
                ). Nadie en la videollamada verá entrar un “asistente robot”
                incómodo a la sala.
              </p>
            </div>

            <div className="mt-6 rounded-2xl bg-slate-50 border border-slate-200/80 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-xs font-medium text-slate-700">
                <Cloud className="w-4 h-4 text-brand-600 shrink-0" />
                <span>
                  Mezcla de audio Web en vivo a <strong>96 kbps</strong> con
                  continuidad contextual entre segmentos
                </span>
              </div>
              <span className="text-[11px] font-mono px-2.5 py-1 rounded-md bg-white border border-slate-200 text-slate-500 shrink-0">
                Sin bots en sala
              </span>
            </div>
          </div>

          {/* Card 2: Managed Cloud AI Included (5 cols, Dark Highlight) */}
          <div
            data-reveal
            className="md:col-span-6 lg:col-span-5 rounded-3xl bg-slate-950 text-white p-7 sm:p-8 border border-slate-800 shadow-apple flex flex-col justify-between relative overflow-hidden"
          >
            <div
              aria-hidden="true"
              className="absolute -bottom-16 -right-16 w-48 h-48 rounded-full bg-brand-600/30 blur-3xl"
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
          </div>

          {/* Card 3: Zero-Retention Audio Privacy (4 cols) */}
          <div
            data-reveal
            className="md:col-span-3 lg:col-span-4 rounded-3xl bg-white p-7 border border-slate-200/80 shadow-apple flex flex-col justify-between"
          >
            <div>
              <div className="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 mb-4">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-lg sm:text-xl font-bold tracking-tight text-slate-950">
                Privacidad Zero-Retention en Audio
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Cada fragmento viaja cifrado directo a Amazon S3, se transcribe
                y se <strong>elimina de inmediato</strong> tras procesarse, con
                regla de expiración máxima de 24 horas.
              </p>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 text-xs text-emerald-700 font-semibold flex items-center gap-1.5">
              <Trash2 className="w-3.5 h-3.5" />
              <span>Borrado automático post-transcripción</span>
            </div>
          </div>

          {/* Card 4: Live Streaming + Diff Review (4 cols) */}
          <div
            data-reveal
            className="md:col-span-3 lg:col-span-4 rounded-3xl bg-white p-7 border border-slate-200/80 shadow-apple flex flex-col justify-between"
          >
            <div>
              <div className="w-10 h-10 rounded-2xl bg-sky-50 border border-sky-100 flex items-center justify-center text-sky-600 mb-4">
                <GitCompare className="w-5 h-5" />
              </div>
              <h3 className="text-lg sm:text-xl font-bold tracking-tight text-slate-950">
                Escritura en vivo + Visor Diff seguro
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Mira cómo tu minuta se redacta en tiempo real al finalizar.
                Nunca sobrescribe tus apuntes previos a ciegas: audita adiciones
                en el visor <strong>Diff</strong> y consulta la transcripción
                literal.
              </p>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 flex items-center gap-2 text-xs font-semibold text-brand-700">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Historial de revisiones guardado</span>
            </div>
          </div>

          {/* Card 5: 4 Plantillas de Estudio y Trabajo (4 cols) */}
          <div
            data-reveal
            className="md:col-span-3 lg:col-span-4 rounded-3xl bg-white p-7 border border-slate-200/80 shadow-apple flex flex-col justify-between"
          >
            <div>
              <div className="w-10 h-10 rounded-2xl bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600 mb-4">
                <FileText className="w-5 h-5" />
              </div>
              <h3 className="text-lg sm:text-xl font-bold tracking-tight text-slate-950">
                4 Plantillas inteligentes listas para usar
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Elige en un toque cómo estructurar tu voz:{" "}
                <strong>Reunión</strong>, <strong>Clase</strong>,{" "}
                <strong>Apuntes</strong> o <strong>Dictado limpio</strong>,
                extrayendo acuerdos y tareas interactivas{" "}
                <code className="px-1 py-0.5 bg-slate-100 rounded text-xs">
                  - [ ]
                </code>
                .
              </p>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap gap-1.5 text-[11px] font-semibold text-slate-600">
              <span className="px-2 py-0.5 rounded bg-slate-100">Reunión</span>
              <span className="px-2 py-0.5 rounded bg-slate-100">Clase</span>
              <span className="px-2 py-0.5 rounded bg-slate-100">Apuntes</span>
              <span className="px-2 py-0.5 rounded bg-slate-100">
                Dictado limpio
              </span>
            </div>
          </div>

          {/* Card 6: Resiliencia Offline IndexedDB + Organización Cloud (8 cols) */}
          <div
            data-reveal
            className="md:col-span-6 lg:col-span-8 rounded-3xl bg-white p-7 sm:p-8 border border-slate-200/80 shadow-apple flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6"
          >
            <div className="max-w-xl">
              <div className="flex items-center gap-2.5 mb-3">
                <span className="w-10 h-10 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
                  <WifiOff className="w-5 h-5" />
                </span>
                <span className="w-10 h-10 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700">
                  <Search className="w-5 h-5" />
                </span>
              </div>
              <h3 className="text-lg sm:text-xl font-bold tracking-tight text-slate-950">
                Resiliencia ante cortes de Wi-Fi + Organización Cloud
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Cada segmento de 50 segundos se respalda primero en{" "}
                <code className="px-1 bg-slate-100 rounded text-xs">
                  IndexedDB
                </code>{" "}
                y se reintenta automáticamente si cae internet. Tus notas
                quedan sincronizadas en carpetas con colores y búsqueda
                Full-Text en la nube.
              </p>
            </div>

            <div className="shrink-0 w-full sm:w-56 rounded-2xl bg-slate-50 border border-slate-200/80 p-3.5 text-xs text-slate-800 space-y-1.5">
              <div className="font-bold text-slate-950">
                Cola resiliente activa
              </div>
              <div className="text-emerald-700 font-medium">
                ✓ Bloque 1 transcrito y purgado
              </div>
              <div className="text-emerald-700 font-medium">
                ✓ Bloque 2 transcrito y purgado
              </div>
              <div className="text-brand-700 font-medium">
                ↻ Bloque 3 sincronizando...
              </div>
            </div>
          </div>

          {/* Card 7: Quota Transparency & Grace Margin (4 cols) */}
          <div
            data-reveal
            className="md:col-span-6 lg:col-span-4 rounded-3xl bg-white p-7 border border-slate-200/80 shadow-apple flex flex-col justify-between"
          >
            <div>
              <div className="w-10 h-10 rounded-2xl bg-brand-50 border border-brand-100 flex items-center justify-center text-brand-600 mb-4">
                <Gauge className="w-5 h-5" />
              </div>
              <h3 className="text-lg sm:text-xl font-bold tracking-tight text-slate-950">
                Cuota transparente con margen de gracia
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Controla tus minutos en tiempo real con avisos preventivos al
                80% y un <strong>margen de gracia de 10 minutos</strong> para no
                cortar jamás una reunión que ya empezó.
              </p>
            </div>
            <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-medium">
              <span>Starter: 60 min/mes</span>
              <span className="text-brand-700 font-semibold">
                Pro: 900 min/mes
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
