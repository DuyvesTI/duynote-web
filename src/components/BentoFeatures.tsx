import {
  Archive,
  Database,
  FileText,
  GitCompare,
  KeyRound,
  Lock,
  MessageCircle,
  Search,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";

export function BentoFeatures() {
  return (
    <section id="funciones" className="py-20 sm:py-28 bg-apple-gray">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div data-reveal className="max-w-3xl mb-14">
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-600 mb-3">
            Ingeniería centrada en ti
          </p>
          <h2 className="text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-slate-950 leading-[1.1]">
            Todo el poder de la IA moderna.
            <br />
            <span className="text-slate-500">
              Ninguna suscripción mensual.
            </span>
          </h2>
          <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed">
            Diseñado bajo el estándar de transparencia de{" "}
            <strong className="font-semibold text-slate-900">DTI DuyvesTI</strong>:
            una app ultraligera (~23 MB en Android) donde tus notas, grabaciones y claves te pertenecen por completo.
          </p>
        </div>

        {/* Asymmetric Apple Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-6 lg:grid-cols-12 gap-5">
          {/* Card 1: Local-First SQLite + FTS5 (Large 7 cols) */}
          <div
            data-reveal
            className="md:col-span-6 lg:col-span-7 rounded-3xl bg-white p-7 sm:p-8 border border-slate-200/80 shadow-apple flex flex-col justify-between"
          >
            <div>
              <div className="w-11 h-11 rounded-2xl bg-brand-50 border border-brand-100 flex items-center justify-center text-brand-600 mb-5">
                <Database className="w-5 h-5" />
              </div>
              <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-950">
                Privacidad Local-First con SQLite + FTS5
              </h3>
              <p className="mt-2.5 text-sm sm:text-base text-slate-600 leading-relaxed">
                Tus apuntes, carpetas de colores, etiquetas y grabaciones se almacenan directamente en tu dispositivo, no en servidores ajenos. Abre al instante sin pantallas de inicio de sesión obligatorias.
              </p>
            </div>

            <div className="mt-6 rounded-2xl bg-slate-50 border border-slate-200/80 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-xs font-medium text-slate-700">
                <Search className="w-4 h-4 text-brand-600 shrink-0" />
                <span>
                  Búsqueda instantánea FTS5 en <strong>títulos, notas y transcripciones de audio</strong>
                </span>
              </div>
              <span className="text-[11px] font-mono px-2.5 py-1 rounded-md bg-white border border-slate-200 text-slate-500 shrink-0">
                &lt; 5 ms local
              </span>
            </div>
          </div>

          {/* Card 2: Zero Subscriptions + 30s Free AI (5 cols, Dark Highlight) */}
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
                $0 al mes. Conecta tu IA gratis en 30 segundos.
              </h3>
              <p className="mt-2.5 text-sm text-slate-300 leading-relaxed">
                Usa las capas gratuitas oficiales de <strong className="text-white">Google Gemini</strong>,{" "}
                <strong className="text-white">Groq</strong> o inicia sesión en{" "}
                <strong className="text-white">OpenRouter en 1 clic</strong> (OAuth PKCE) sin copiar claves.
              </p>
            </div>

            <div className="mt-6 flex flex-wrap gap-1.5 text-[11px] font-medium">
              {[
                "Gemini Multimodal",
                "Groq Whisper + Llama",
                "OpenRouter 1-Clic",
                "OpenAI",
                "Claude",
                "Ollama Local",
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

          {/* Card 3: Grabación con Pantalla Bloqueada (4 cols) */}
          <div
            data-reveal
            className="md:col-span-3 lg:col-span-4 rounded-3xl bg-white p-7 border border-slate-200/80 shadow-apple flex flex-col justify-between"
          >
            <div>
              <div className="w-10 h-10 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 mb-4">
                <Lock className="w-5 h-5" />
              </div>
              <h3 className="text-lg sm:text-xl font-bold tracking-tight text-slate-950">
                Grabación continua con pantalla bloqueada
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Servicio nativo en primer plano en Android e iOS. Guarda tu teléfono en el bolsillo durante una clase o reunión larga sin perder ni un segundo de voz.
              </p>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 text-xs text-slate-500 font-medium flex items-center justify-between">
              <span>Reproductor integrado</span>
              <span className="font-mono text-slate-700">1x · 1.25x · 1.5x · 2x</span>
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
                Mira cómo tu nota se redacta en tiempo real al parar el audio. Nunca sobrescribe a ciegas: compara cambios en el visor Diff, consulta la transcripción literal o pulsa <strong>Deshacer</strong>.
              </p>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 flex items-center gap-2 text-xs font-semibold text-brand-700">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Respeta tus apuntes previos siempre</span>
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
                Elige en un toque cómo quieres estructurar tu voz: <strong>Apuntes</strong>, <strong>Reunión</strong>, <strong>Clase</strong> o <strong>Dictado limpio</strong>, extrayendo tareas interactivas <code className="px-1 py-0.5 bg-slate-100 rounded text-xs">- [ ]</code>.
              </p>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap gap-1.5 text-[11px] font-semibold text-slate-600">
              <span className="px-2 py-0.5 rounded bg-slate-100">Apuntes</span>
              <span className="px-2 py-0.5 rounded bg-slate-100">Reunión</span>
              <span className="px-2 py-0.5 rounded bg-slate-100">Clase</span>
              <span className="px-2 py-0.5 rounded bg-slate-100">Dictado limpio</span>
            </div>
          </div>

          {/* Card 6: WhatsApp Ready + .ZIP Total Backup (8 cols) */}
          <div
            data-reveal
            className="md:col-span-3 lg:col-span-8 rounded-3xl bg-white p-7 sm:p-8 border border-slate-200/80 shadow-apple flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6"
          >
            <div className="max-w-xl">
              <div className="flex items-center gap-2.5 mb-3">
                <span className="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
                  <MessageCircle className="w-5 h-5" />
                </span>
                <span className="w-10 h-10 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700">
                  <Archive className="w-5 h-5" />
                </span>
              </div>
              <h3 className="text-lg sm:text-xl font-bold tracking-tight text-slate-950">
                Listo para WhatsApp en 1 toque y Respaldo Total (.zip)
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Envía minutas o resúmenes a WhatsApp, Telegram o Correo con formato limpio automático (títulos destacados, viñetas <code className="px-1 bg-slate-100 rounded">•</code> y casillas <code className="px-1 bg-slate-100 rounded">☐/☑</code>). Además, exporta documentos <code className="px-1 bg-slate-100 rounded">.md</code> o crea una copia de seguridad completa en <code className="px-1 bg-slate-100 rounded">.zip</code> con todas tus notas, carpetas y audios.
              </p>
            </div>

            <div className="shrink-0 w-full sm:w-52 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 p-3.5 text-xs text-emerald-950 font-mono space-y-1">
              <div className="font-bold">*Minuta Kickoff*</div>
              <div>• Entrega fase 1 el viernes</div>
              <div>☐ Revisar contrato único</div>
              <div>☑ Aprobar arquitectura</div>
            </div>
          </div>

          {/* Card 7: Keychain Security & Self-Healing (4 cols) */}
          <div
            data-reveal
            className="md:col-span-6 lg:col-span-4 rounded-3xl bg-white p-7 border border-slate-200/80 shadow-apple flex flex-col justify-between"
          >
            <div>
              <div className="w-10 h-10 rounded-2xl bg-brand-50 border border-brand-100 flex items-center justify-center text-brand-600 mb-4">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-lg sm:text-xl font-bold tracking-tight text-slate-950">
                Llavero seguro + Auto-Curación
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Tus claves API se guardan cifradas en el llavero nativo del sistema (<code className="px-1 bg-slate-100 rounded text-xs">SecureStorage</code>) y DuyNote conmuta automáticamente de modelo ante saturación (<code className="px-1 bg-slate-100 rounded text-xs">503/404</code>).
              </p>
            </div>
            <div className="mt-5 pt-4 border-t border-slate-100 flex items-center gap-1.5 text-xs text-slate-500 font-medium">
              <KeyRound className="w-3.5 h-3.5 text-brand-600" />
              <span>Cifrado nativo en Android, iOS y Windows</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
