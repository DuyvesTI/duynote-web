import {
  Clock,
  ExternalLink,
  Monitor,
  Play,
  Smartphone,
  TabletSmartphone,
} from "lucide-react";
import { PLAY_STORE_URL } from "@/lib/storeLinks";

export function DownloadsHub() {
  return (
    <section id="descargas" className="py-20 sm:py-28 bg-apple-gray">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div data-reveal className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-50 border border-brand-200 text-brand-700 text-xs font-semibold mb-4">
            Tiendas Oficiales · Versión actual v1.2.2
          </div>
          <h2 className="text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-slate-950 leading-[1.1]">
            Descarga DuyNote hoy en tu Android.
          </h2>
          <p className="mt-4 text-base sm:text-lg text-slate-600">
            Ultraligero (~23 MB), rápido y sin anuncios ni suscripciones ocultas. Disponible ahora en Google Play Store y próximamente en iOS y Windows.
          </p>
        </div>

        {/* 3 Store Cards: Android Active + iOS & Windows Coming Soon */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Android — Google Play (ACTIVE) */}
          <div
            data-reveal
            className="rounded-3xl bg-white p-7 border-2 border-brand-600 shadow-apple-lg flex flex-col justify-between relative"
          >
            <span className="absolute -top-3 right-6 px-3 py-0.5 rounded-full bg-brand-600 text-white text-[11px] font-semibold shadow-sm">
              Disponible ahora
            </span>
            <div>
              <div className="w-12 h-12 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center mb-5">
                <Smartphone className="w-6 h-6" />
              </div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-2xl font-bold text-slate-950">Android</h3>
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  ~23 MB
                </span>
              </div>
              <p className="text-xs font-medium text-slate-500 mt-1">
                Google Play Store · Android 8.0 o superior
              </p>
              <p className="mt-3.5 text-sm text-slate-600 leading-relaxed">
                Grabación continua con pantalla bloqueada, escritura con IA en tiempo real, plantillas inteligentes y envío directo a WhatsApp.
              </p>
            </div>

            <div className="mt-7 pt-5 border-t border-slate-100">
              <a
                href={PLAY_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2.5 rounded-full bg-brand-600 hover:bg-brand-700 active:scale-[0.99] text-white text-sm font-semibold py-3 px-5 shadow-md shadow-brand-600/25 transition-all"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Obtener en Google Play</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-80" />
              </a>
            </div>
          </div>

          {/* iOS — App Store (COMING SOON) */}
          <div
            data-reveal
            className="rounded-3xl bg-white/80 p-7 border border-slate-200/90 shadow-apple flex flex-col justify-between relative"
          >
            <span className="absolute -top-3 right-6 inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-slate-200 text-slate-700 text-[11px] font-semibold">
              <Clock className="w-3 h-3" />
              Próximamente
            </span>
            <div>
              <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mb-5">
                <TabletSmartphone className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-bold text-slate-900">iOS</h3>
              <p className="text-xs font-medium text-slate-400 mt-1">
                Apple App Store · iPhone & iPad
              </p>
              <p className="mt-3.5 text-sm text-slate-500 leading-relaxed">
                Experiencia nativa para iPhone y iPad con grabación de audio en segundo plano, Keychain cifrado y compatibilidad total con respaldos <code className="px-1 bg-slate-100 rounded text-xs">.zip</code>.
              </p>
            </div>

            <div className="mt-7 pt-5 border-t border-slate-100">
              <span
                aria-disabled="true"
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-slate-100 text-slate-500 border border-slate-200 text-xs font-semibold py-3 px-5 cursor-not-allowed select-none"
              >
                <Clock className="w-3.5 h-3.5" />
                <span>Próximamente en App Store</span>
              </span>
            </div>
          </div>

          {/* Windows — Microsoft Store (COMING SOON) */}
          <div
            data-reveal
            className="rounded-3xl bg-white/80 p-7 border border-slate-200/90 shadow-apple flex flex-col justify-between relative"
          >
            <span className="absolute -top-3 right-6 inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-slate-200 text-slate-700 text-[11px] font-semibold">
              <Clock className="w-3 h-3" />
              Próximamente
            </span>
            <div>
              <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mb-5">
                <Monitor className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-bold text-slate-900">Windows</h3>
              <p className="text-xs font-medium text-slate-400 mt-1">
                Microsoft Store · Windows 10 / 11 (64 bits)
              </p>
              <p className="mt-3.5 text-sm text-slate-500 leading-relaxed">
                Editor Markdown a pantalla dividida para reuniones y clases en escritorio, con soporte para IA en la nube o modelos locales con Ollama.
              </p>
            </div>

            <div className="mt-7 pt-5 border-t border-slate-100">
              <span
                aria-disabled="true"
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-slate-100 text-slate-500 border border-slate-200 text-xs font-semibold py-3 px-5 cursor-not-allowed select-none"
              >
                <Clock className="w-3.5 h-3.5" />
                <span>Próximamente en Microsoft Store</span>
              </span>
            </div>
          </div>
        </div>

        {/* Release Notes Summary Strip */}
        <div
          data-reveal
          className="mt-8 rounded-2xl bg-white border border-slate-200/80 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-slate-600"
        >
          <div>
            <strong className="text-slate-900">
              Novedades de DuyNote v1.2.2 en Android:
            </strong>{" "}
            aplicación optimizada (~23 MB), asistente preventivo antes de grabar, conexión guiada en 30 s (Gemini, Groq y OpenRouter 1-clic), auto-curación ante errores 503/404 y grabación en pantalla bloqueada reforzada.
          </div>
          <a
            href={PLAY_STORE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-semibold text-brand-600 hover:underline shrink-0"
          >
            <span>Ver ficha en Google Play</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </section>
  );
}
