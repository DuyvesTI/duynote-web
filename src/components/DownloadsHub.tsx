import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Globe,
  Monitor,
  Smartphone,
  Sparkles,
  TabletSmartphone,
} from "lucide-react";
import { SpotlightCard } from "@/components/ui/SpotlightCard";

export function DownloadsHub() {
  return (
    <section
      id="plataformas"
      className="py-20 sm:py-28 bg-apple-gray dark:bg-[#0B0D12] transition-colors duration-300"
    >
      {/* Anchor compatibility bridge for #descargas */}
      <div id="descargas" className="scroll-mt-24" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div data-reveal className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-50 dark:bg-brand-500/10 border border-brand-200 dark:border-brand-400/30 text-brand-700 dark:text-brand-300 text-xs font-semibold mb-4">
            Plataformas y Hoja de Ruta
          </div>
          <h2 className="text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-slate-950 dark:text-white leading-[1.1]">
            Úsalo hoy directo en tu navegador.
          </h2>
          <p className="mt-4 text-base sm:text-lg text-slate-600 dark:text-slate-300">
            Actualmente DuyNote opera 100% como aplicación web moderna sin
            instaladores pesados. Las apps nativas para{" "}
            <strong className="text-slate-900 dark:text-white">
              Android, iOS y Windows
            </strong>{" "}
            llegarán en nuestros próximos lanzamientos conectadas a tu misma
            cuenta.
          </p>
        </div>

        {/* Featured Active Platform: Web App / PWA */}
        <SpotlightCard
          reveal
          className="mb-6 rounded-3xl bg-white dark:bg-[#11141D] p-7 sm:p-9 border-2 border-brand-600 dark:border-brand-500/70 shadow-apple-lg flex flex-col lg:flex-row lg:items-center justify-between gap-6"
        >
          <div className="flex items-start gap-5 max-w-2xl">
            <div className="w-14 h-14 rounded-2xl bg-brand-50 dark:bg-brand-500/15 text-brand-600 dark:text-brand-400 border border-brand-100 dark:border-brand-400/25 flex items-center justify-center shrink-0">
              <Globe className="w-7 h-7" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-2xl font-bold text-slate-950 dark:text-white">
                  DuyNote Web App
                </h3>
                <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-brand-600 text-white text-[11px] font-semibold shadow-sm whitespace-nowrap shrink-0">
                  <Sparkles className="w-3 h-3" />
                  Disponible hoy
                </span>
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-400/25 whitespace-nowrap shrink-0">
                  Chrome · Edge · Safari · PWA
                </span>
              </div>
              <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                Accede desde tu computador o navegador móvil sin descargas.
                Incluye captura{" "}
                <strong className="text-slate-900 dark:text-white">
                  Mic + Pestaña
                </strong>{" "}
                para Google Meet, Zoom y Teams, Notas Inteligentes en streaming,
                visor Diff y acceso directo instalable (PWA).
              </p>
            </div>
          </div>

          <div className="shrink-0">
            <Link
              href="/login"
              className="w-full lg:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-brand-600 hover:bg-brand-500 active:scale-[0.99] text-white text-sm font-semibold py-3.5 px-7 shadow-md shadow-brand-600/30 transition-all whitespace-nowrap"
            >
              <span>Abrir DuyNote Web</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </SpotlightCard>

        {/* 3 Native Apps: Coming Soon */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Android — Coming Soon */}
          <SpotlightCard
            reveal
            className="rounded-3xl bg-white/85 dark:bg-[#11141D] p-7 border border-slate-200/90 dark:border-white/10 shadow-apple flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-3 mb-5">
                <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0">
                  <Smartphone className="w-6 h-6" />
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-200/90 dark:bg-white/10 text-slate-700 dark:text-slate-300 text-[11px] font-semibold whitespace-nowrap shrink-0">
                  <Clock className="w-3 h-3" />
                  Próximo lanzamiento
                </span>
              </div>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
                Android
              </h3>
              <p className="text-xs font-medium text-slate-400 mt-1">
                App móvil nativa · Conectada a tu cuenta Cloud
              </p>
              <p className="mt-3.5 text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                Grabación de bolsillo para reuniones presenciales y clases,
                sincronizada automáticamente con tu suscripción y carpetas de
                DuyNote Cloud.
              </p>
            </div>

            <div className="mt-7 pt-5 border-t border-slate-100 dark:border-white/10">
              <span
                aria-disabled="true"
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-white/10 text-xs font-semibold py-3 px-5 cursor-not-allowed select-none"
              >
                <Clock className="w-3.5 h-3.5" />
                <span>Próximamente para Android</span>
              </span>
            </div>
          </SpotlightCard>

          {/* iOS — Coming Soon */}
          <SpotlightCard
            reveal
            className="rounded-3xl bg-white/85 dark:bg-[#11141D] p-7 border border-slate-200/90 dark:border-white/10 shadow-apple flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-3 mb-5">
                <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0">
                  <TabletSmartphone className="w-6 h-6" />
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-200/90 dark:bg-white/10 text-slate-700 dark:text-slate-300 text-[11px] font-semibold whitespace-nowrap shrink-0">
                  <Clock className="w-3 h-3" />
                  Próximo lanzamiento
                </span>
              </div>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
                iOS
              </h3>
              <p className="text-xs font-medium text-slate-400 mt-1">
                iPhone & iPad · Conectada a tu cuenta Cloud
              </p>
              <p className="mt-3.5 text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                Experiencia nativa para iPhone y iPad con captura de audio en
                segundo plano y acceso instantáneo a todas tus Notas
                Inteligentes.
              </p>
            </div>

            <div className="mt-7 pt-5 border-t border-slate-100 dark:border-white/10">
              <span
                aria-disabled="true"
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-white/10 text-xs font-semibold py-3 px-5 cursor-not-allowed select-none"
              >
                <Clock className="w-3.5 h-3.5" />
                <span>Próximamente para iOS</span>
              </span>
            </div>
          </SpotlightCard>

          {/* Windows — Coming Soon */}
          <SpotlightCard
            reveal
            className="rounded-3xl bg-white/85 dark:bg-[#11141D] p-7 border border-slate-200/90 dark:border-white/10 shadow-apple flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-3 mb-5">
                <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0">
                  <Monitor className="w-6 h-6" />
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-200/90 dark:bg-white/10 text-slate-700 dark:text-slate-300 text-[11px] font-semibold whitespace-nowrap shrink-0">
                  <Clock className="w-3 h-3" />
                  Próximo lanzamiento
                </span>
              </div>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
                Windows
              </h3>
              <p className="text-xs font-medium text-slate-400 mt-1">
                Aplicación de escritorio · Windows 10 / 11
              </p>
              <p className="mt-3.5 text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                Cliente nativo de escritorio con captura directa de audio del
                sistema y sincronización en tiempo real con tu espacio de
                trabajo web.
              </p>
            </div>

            <div className="mt-7 pt-5 border-t border-slate-100 dark:border-white/10">
              <span
                aria-disabled="true"
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-white/10 text-xs font-semibold py-3 px-5 cursor-not-allowed select-none"
              >
                <Clock className="w-3.5 h-3.5" />
                <span>Próximamente para Windows</span>
              </span>
            </div>
          </SpotlightCard>
        </div>
      </div>
    </section>
  );
}
