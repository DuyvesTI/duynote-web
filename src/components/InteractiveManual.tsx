"use client";

import { useMemo, useState } from "react";
import {
  Archive,
  CheckCircle2,
  Cpu,
  Download,
  ExternalLink,
  FolderKanban,
  Mic,
  Search,
  Share2,
  Sparkles,
  WifiOff,
} from "lucide-react";
import { PLAY_STORE_URL } from "@/lib/storeLinks";

type GuideId =
  | "instalacion"
  | "ia-setup"
  | "primera-nota"
  | "editor-organizacion"
  | "compartir-respaldo";

type AiTabId = "openrouter" | "gemini" | "groq" | "avanzado";

interface GuideMeta {
  id: GuideId;
  step: string;
  title: string;
  shortDesc: string;
  keywords: string;
  icon: typeof Download;
}

const GUIDES: GuideMeta[] = [
  {
    id: "instalacion",
    step: "Guía 1",
    title: "Instalación y Primer Inicio",
    shortDesc: "Descarga en Google Play, permisos de micrófono y pantalla bloqueada.",
    keywords:
      "instalar google play store android app store ios microsoft store windows permisos microfono notificaciones pantalla bloqueada bateria",
    icon: Download,
  },
  {
    id: "ia-setup",
    step: "Guía 2",
    title: "Conectar tu IA Gratis en 30 Segundos",
    shortDesc: "OpenRouter en 1 clic, Google Gemini, Groq u Ollama local.",
    keywords:
      "configurar ia gratis 30 segundos openrouter oauth 1 clic google gemini aistudio groq whisper llama gsk ollama local openai claude clave api",
    icon: Cpu,
  },
  {
    id: "primera-nota",
    step: "Guía 3",
    title: "Tu Primera Nota con Voz e IA",
    shortDesc: "Apuntes previos, plantillas, grabar sin internet y visor Diff.",
    keywords:
      "grabar voz apuntes previos plantillas reunion clase dictado sin internet offline pendiente de ia reprocesar diff transcripcion deshacer velocidad 1x 2x",
    icon: Mic,
  },
  {
    id: "editor-organizacion",
    step: "Guía 4",
    title: "Editor Markdown, Carpetas y Búsqueda",
    shortDesc: "Vistas Vista/Dividida/Editar, casillas - [ ], colores y FTS5.",
    keywords:
      "editor markdown vista dividida editar casillas tareas interactivas h2 negrita carpetas colores fijar pin etiquetas busqueda instantanea fts5",
    icon: FolderKanban,
  },
  {
    id: "compartir-respaldo",
    step: "Guía 5",
    title: "Compartir por WhatsApp y Respaldo (.zip)",
    shortDesc: "Envío limpio a chats, exportar .md y copia de seguridad total.",
    keywords:
      "compartir whatsapp telegram correo exportar markdown md audios wav m4a copia de seguridad respaldo restaurar zip cambiar telefono pc",
    icon: Share2,
  },
];

export function InteractiveManual() {
  const [activeGuide, setActiveGuide] = useState<GuideId>("ia-setup");
  const [aiTab, setAiTab] = useState<AiTabId>("openrouter");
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

  const selectGuide = (id: GuideId) => {
    setActiveGuide(id);
  };

  return (
    <section id="manual" className="py-20 sm:py-28 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Header + Search Bar */}
        <div
          data-reveal
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12"
        >
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-brand-600 mb-3">
              Manual de Usuario Oficial · DuyNote v1.2.2
            </p>
            <h2 className="text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-slate-950 leading-[1.1]">
              Domina DuyNote paso a paso.
            </h2>
            <p className="mt-3 text-base sm:text-lg text-slate-600">
              ¿Ya descargaste la aplicación? Consulta esta guía interactiva desde tu teléfono o computadora cada vez que lo necesites.
            </p>
          </div>

          {/* Search Filter */}
          <div className="w-full lg:w-80">
            <label htmlFor="manual-search" className="sr-only">
              Buscar tema en el manual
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
                placeholder="Buscar: Gemini, WhatsApp, .zip, Diff..."
                className="w-full rounded-2xl bg-apple-gray border border-slate-200 pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-600 focus:bg-white transition-all"
              />
            </div>
          </div>
        </div>

        {/* Anchor bridge for #configurar-ia */}
        <div id="configurar-ia" className="scroll-mt-24" />

        {/* Interactive Layout: Left Sidebar Navigation + Right Guide View */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Guide Selector List */}
          <div className="lg:col-span-4 space-y-2 lg:sticky lg:top-20">
            {filteredGuides.length === 0 ? (
              <div className="p-5 rounded-2xl bg-apple-gray border border-slate-200 text-sm text-slate-600">
                No encontramos una guía con “{query}”.{" "}
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="text-brand-600 font-semibold underline"
                >
                  Mostrar todas las guías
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
                    onClick={() => selectGuide(g.id)}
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
                      <Icon className="w-4.5 h-4.5" />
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
            {/* GUIDE 1: INSTALACIÓN Y PRIMER INICIO */}
            {activeGuide === "instalacion" && (
              <div className="space-y-6">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
                    Guía 1 · Instalación y permisos
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-bold text-slate-950 mt-1">
                    Instalación y Primer Inicio sin fricciones
                  </h3>
                  <p className="mt-2 text-sm sm:text-base text-slate-600">
                    DuyNote no te exige crear cuentas ni registrar tarjetas. Instálalo, concede permiso al micrófono y empieza a crear notas al instante.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="rounded-2xl bg-white p-5 border border-slate-200">
                    <h4 className="font-bold text-slate-900 text-base">
                      En Android (Google Play Store)
                    </h4>
                    <ol className="mt-3 space-y-2 text-xs sm:text-sm text-slate-600 list-decimal list-inside">
                      <li>
                        Instala{" "}
                        <a
                          href={PLAY_STORE_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-brand-600 font-semibold hover:underline"
                        >
                          DuyNote desde Google Play
                        </a>{" "}
                        (peso ultraligero ~23 MB).
                      </li>
                      <li>
                        Abre la app directamente: no necesitas crear usuario ni ingresar correo electrónico.
                      </li>
                      <li>
                        Al pulsar <strong>Grabar</strong> por primera vez, concede permiso de{" "}
                        <strong>Micrófono</strong> y de{" "}
                        <strong>Notificaciones</strong> (necesario para mantener el aviso activo mientras grabas con la pantalla bloqueada).
                      </li>
                    </ol>
                  </div>

                  <div className="rounded-2xl bg-white p-5 border border-slate-200">
                    <h4 className="font-bold text-slate-900 text-base">
                      Próximamente en iOS y Windows
                    </h4>
                    <ul className="mt-3 space-y-2 text-xs sm:text-sm text-slate-600">
                      <li>
                        <strong>iOS (App Store · Próximamente):</strong> versión nativa para iPhone y iPad con captura de audio en segundo plano y llavero Keychain.
                      </li>
                      <li>
                        <strong>Windows (Microsoft Store · Próximamente):</strong> ideal para reuniones o clases desde tu PC con editor Markdown a vista dividida.
                      </li>
                      <li>
                        <strong>Tus notas viajan contigo:</strong> cualquier copia de seguridad <code className="px-1 bg-slate-100 rounded">.zip</code> creada hoy en Android podrá restaurarse en 1 clic cuando instales DuyNote en iOS o Windows.
                      </li>
                    </ul>
                  </div>
                </div>

                <div className="rounded-2xl bg-brand-50 border border-brand-200/80 p-5 text-xs sm:text-sm text-brand-950">
                  <strong>Consejo de oro para clases o reuniones largas en Android:</strong>{" "}
                  Ve a <em>Ajustes del teléfono → Aplicaciones → DuyNote → Batería</em> y selecciona{" "}
                  <strong>“Sin restricciones”</strong>. Así el sistema operativo jamás cortará tu grabación aunque la pantalla lleve 1 hora apagada.
                </div>
              </div>
            )}

            {/* GUIDE 2: CONECTAR IA GRATIS EN 30 SEGUNDOS */}
            {activeGuide === "ia-setup" && (
              <div className="space-y-6">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
                    Guía 2 · Configuración de Voz e IA
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-bold text-slate-950 mt-1">
                    Conecta tu IA gratis en 30 segundos
                  </h3>
                  <p className="mt-2 text-sm sm:text-base text-slate-600">
                    Dentro de DuyNote toca el ícono de <strong>Configuración de IA (✦)</strong> arriba a la derecha. En <strong>Modo Fácil</strong> tienes tres opciones gratuitas guiadas más el Modo Avanzado:
                  </p>
                </div>

                {/* 4 Sub-tabs for AI Providers */}
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { id: "openrouter", label: "A. OpenRouter (1 clic)" },
                      { id: "gemini", label: "B. Google Gemini Gratis" },
                      { id: "groq", label: "C. Groq Ultrarrápido" },
                      { id: "avanzado", label: "D. Avanzado / Ollama Local" },
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setAiTab(t.id)}
                      className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                        aiTab === t.id
                          ? "bg-brand-600 text-white shadow-sm"
                          : "bg-white text-slate-700 border border-slate-200 hover:border-brand-300"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                {aiTab === "openrouter" && (
                  <div className="rounded-2xl bg-white p-6 border border-slate-200 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-lg font-bold text-slate-950">
                        Opción A: OpenRouter en 1 clic (Sin copiar claves)
                      </h4>
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                        Más fácil
                      </span>
                    </div>
                    <ol className="space-y-2.5 text-sm text-slate-700 list-decimal list-inside">
                      <li>
                        Abre <strong>Configuración de Voz e IA</strong> en DuyNote y selecciona la tarjeta <strong>OpenRouter</strong>.
                      </li>
                      <li>
                        Pulsa el botón <strong>“Conectar con OpenRouter en 1 clic”</strong>.
                      </li>
                      <li>
                        Se abrirá tu navegador seguro (OAuth PKCE): inicia sesión con tu cuenta de Google o GitHub y autoriza a DuyNote.
                      </li>
                      <li>
                        ¡Listo! DuyNote recibirá la credencial cifrada automáticamente y verificará el mejor modelo disponible.
                      </li>
                    </ol>
                  </div>
                )}

                {aiTab === "gemini" && (
                  <div className="rounded-2xl bg-white p-6 border border-slate-200 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-lg font-bold text-slate-950">
                        Opción B: Google Gemini Gratis (Recomendado todo-en-uno)
                      </h4>
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-brand-50 text-brand-700 border border-brand-200">
                        Audio directo + Texto
                      </span>
                    </div>
                    <p className="text-sm text-slate-600">
                      Con una sola clave gratuita de tu cuenta Google, Gemini escucha directamente el audio y redacta la nota enriquecida:
                    </p>
                    <ol className="space-y-2.5 text-sm text-slate-700 list-decimal list-inside">
                      <li>
                        Entra a{" "}
                        <a
                          href="https://aistudio.google.com/apikey"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-brand-600 font-semibold inline-flex items-center gap-1 hover:underline"
                        >
                          Google AI Studio (Crear API Key)
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>{" "}
                        con tu cuenta Gmail y pulsa <strong>Create API key</strong>.
                      </li>
                      <li>
                        Copia la clave generada (comienza con <code className="px-1.5 py-0.5 bg-slate-100 rounded">AIza...</code>).
                      </li>
                      <li>
                        En DuyNote → <strong>Modo Fácil → Google Gemini</strong>, pega la clave y toca <strong>Conectar</strong>.
                      </li>
                      <li>
                        DuyNote probará la conexión en vivo, elegirá automáticamente el modelo activo más rápido y guardará tu clave en el llavero seguro.
                      </li>
                    </ol>
                  </div>
                )}

                {aiTab === "groq" && (
                  <div className="rounded-2xl bg-white p-6 border border-slate-200 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-lg font-bold text-slate-950">
                        Opción C: Groq Gratis (Velocidad extrema ~2 segundos)
                      </h4>
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-purple-50 text-purple-700 border border-purple-200">
                        Whisper v3 Turbo + Llama 3.3
                      </span>
                    </div>
                    <ol className="space-y-2.5 text-sm text-slate-700 list-decimal list-inside">
                      <li>
                        Abre{" "}
                        <a
                          href="https://console.groq.com/keys"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-brand-600 font-semibold inline-flex items-center gap-1 hover:underline"
                        >
                          Groq Console (API Keys)
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>{" "}
                        y crea una clave gratuita.
                      </li>
                      <li>
                        Copia tu clave (comienza con <code className="px-1.5 py-0.5 bg-slate-100 rounded">gsk_...</code>).
                      </li>
                      <li>
                        Pégala en la tarjeta <strong>Groq</strong> del Modo Fácil en DuyNote y pulsa <strong>Conectar</strong>. Incluso si la pegas por error en otra tarjeta, DuyNote detecta el prefijo <code className="px-1 bg-slate-100 rounded">gsk_</code> y la configura por ti.
                      </li>
                    </ol>
                  </div>
                )}

                {aiTab === "avanzado" && (
                  <div className="rounded-2xl bg-white p-6 border border-slate-200 space-y-4">
                    <h4 className="text-lg font-bold text-slate-950">
                      Opción D: Modo Avanzado e IA Local con Ollama / LM Studio
                    </h4>
                    <p className="text-sm text-slate-600">
                      Si eres desarrollador o buscas control granular, cambia al <strong>Modo Avanzado</strong> en la parte superior de Configuración de IA:
                    </p>
                    <ul className="space-y-2 text-sm text-slate-700">
                      <li>
                        • <strong>Ollama en tu PC:</strong> apunta a{" "}
                        <code className="px-1.5 py-0.5 bg-slate-100 rounded">
                          http://localhost:11434/v1
                        </code>{" "}
                        (ej. <code className="px-1 bg-slate-100 rounded">llama3.2</code> o <code className="px-1 bg-slate-100 rounded">qwen2.5</code>) sin enviar texto a internet.
                      </li>
                      <li>
                        • <strong>Proveedores comerciales propios:</strong> conecta tus propias claves de <strong>OpenAI</strong> (<code className="px-1 bg-slate-100 rounded">gpt-4o-mini</code>) o <strong>Anthropic Claude</strong>.
                      </li>
                      <li>
                        • <strong>Servidor Whisper propio:</strong> configura cualquier endpoint compatible con <code className="px-1 bg-slate-100 rounded">/v1/audio/transcriptions</code>.
                      </li>
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* GUIDE 3: TU PRIMERA NOTA CON VOZ E IA */}
            {activeGuide === "primera-nota" && (
              <div className="space-y-6">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
                    Guía 3 · Flujo de grabación y enriquecimiento
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-bold text-slate-950 mt-1">
                    Cómo grabar, usar plantillas y revisar cambios
                  </h3>
                </div>

                <div className="space-y-4">
                  <div className="rounded-2xl bg-white p-5 border border-slate-200">
                    <h4 className="font-bold text-slate-900">
                      1. Escribe ideas base (opcional) + Elige tu plantilla
                    </h4>
                    <p className="mt-1.5 text-sm text-slate-600">
                      Puedes anotar nombres, fechas o puntos clave antes o mientras grabas. Selecciona arriba la plantilla deseada (<strong>Apuntes</strong>, <strong>Reunión</strong>, <strong>Clase</strong> o <strong>Dictado limpio</strong>) y pulsa <strong>Grabar</strong>.
                    </p>
                  </div>

                  <div className="rounded-2xl bg-white p-5 border border-slate-200">
                    <h4 className="font-bold text-slate-900 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-brand-600" />
                      2. Detén el audio y revisa con total seguridad
                    </h4>
                    <p className="mt-1.5 text-sm text-slate-600">
                      Al pulsar <strong>Detener</strong>, verás cómo DuyNote escribe la nota enriquecida en tiempo real (Streaming). Arriba aparecerá la barra de revisión con tres controles:
                    </p>
                    <ul className="mt-2.5 space-y-1.5 text-sm text-slate-700">
                      <li>
                        • <strong>Aceptar:</strong> confirma la versión enriquecida y oculta el aviso.
                      </li>
                      <li>
                        • <strong>Ver Diff / Transcripción:</strong> abre una ventana clara con lo que agregó la IA en verde, lo que cambió y la transcripción literal palabra por palabra.
                      </li>
                      <li>
                        • <strong>Deshacer (↺):</strong> restaura instantáneamente tu texto exactamente como estaba antes del enriquecimiento.
                      </li>
                    </ul>
                  </div>

                  <div className="rounded-2xl bg-amber-50/80 p-5 border border-amber-200">
                    <h4 className="font-bold text-amber-950 flex items-center gap-2">
                      <WifiOff className="w-4 h-4 text-amber-700" />
                      ¿Estás en un lugar sin internet o aún no configuraste IA?
                    </h4>
                    <p className="mt-1.5 text-sm text-amber-900 leading-relaxed">
                      Pulsa <strong>“Solo guardar audio”</strong> al iniciar la grabación. Tu voz quedará resguardada localmente con la etiqueta <strong>“Pendiente de IA”</strong>. Cuando tengas conexión, abre el botón <strong>Audios (🎵)</strong> de la nota —donde también puedes escuchar tus grabaciones a velocidad <code className="px-1 bg-white/80 rounded">1x</code>, <code className="px-1 bg-white/80 rounded">1.25x</code>, <code className="px-1 bg-white/80 rounded">1.5x</code> o <code className="px-1 bg-white/80 rounded">2x</code>— y toca <strong>Reprocesar con IA</strong>.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* GUIDE 4: EDITOR MARKDOWN, CARPETAS Y BÚSQUEDA */}
            {activeGuide === "editor-organizacion" && (
              <div className="space-y-6">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
                    Guía 4 · Productividad diaria
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-bold text-slate-950 mt-1">
                    Editor Markdown, Carpetas de Colores y Búsqueda FTS5
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="rounded-2xl bg-white p-5 border border-slate-200">
                    <h4 className="font-bold text-slate-900">
                      3 Modos de Vista + Tareas Clicables
                    </h4>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                      Alterna en un toque entre <strong>Vista</strong> (lectura limpia donde puedes marcar casillas <code className="px-1 bg-slate-100 rounded">- [ ]</code> directamente con el dedo o ratón), <strong>Dividida</strong> (código y vista previa lado a lado en PC/tablet) y <strong>Editar</strong> (con barra rápida para <code className="px-1 bg-slate-100 rounded">H2</code>, negrita, viñetas, tareas y separadores).
                    </p>
                  </div>

                  <div className="rounded-2xl bg-white p-5 border border-slate-200">
                    <h4 className="font-bold text-slate-900">
                      Carpetas con Color, Fijado y Etiquetas
                    </h4>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                      Crea carpetas personalizadas eligiendo entre 6 colores distintivos (Trabajo, Universidad, Clientes...), mueve notas entre carpetas, fija tus apuntes urgentes arriba con el ícono de chincheta y filtra por etiquetas.
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl bg-white p-5 border border-slate-200 flex items-start gap-3.5">
                  <CheckCircle2 className="w-5 h-5 text-brand-600 shrink-0 mt-0.5" />
                  <div className="text-sm text-slate-600">
                    <strong className="text-slate-900">
                      Búsqueda profunda en audios:
                    </strong>{" "}
                    Escribe cualquier término en la barra superior de búsqueda. El motor SQLite FTS5 buscará al instante tanto en el texto de tus notas como dentro de las transcripciones históricas de tus grabaciones.
                  </div>
                </div>
              </div>
            )}

            {/* GUIDE 5: COMPARTIR POR WHATSAPP Y COPIAS DE SEGURIDAD (.ZIP) */}
            {activeGuide === "compartir-respaldo" && (
              <div className="space-y-6">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
                    Guía 5 · Exportación y Respaldo Total
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-bold text-slate-950 mt-1">
                    WhatsApp en 1 toque y Copias de Seguridad (.zip)
                  </h3>
                </div>

                <div className="space-y-3.5">
                  <div className="rounded-2xl bg-white p-5 border border-slate-200">
                    <h4 className="font-bold text-slate-900">
                      Opciones del menú Compartir / Exportar dentro de una nota:
                    </h4>
                    <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
                      <li>
                        • <strong className="text-slate-900">Enviar apuntes por WhatsApp / Chat:</strong>{" "}
                        convierte automáticamente la sintaxis Markdown a un mensaje limpio listo para pegar o compartir en WhatsApp, Telegram o Correo (en escritorio Windows lo copia directo al portapapeles con formato limpio).
                      </li>
                      <li>
                        • <strong className="text-slate-900">Exportar como Markdown (.md):</strong>{" "}
                        guarda un archivo estándar compatible con Obsidian, Notion o GitHub que incluye encabezado de metadatos y las transcripciones adjuntas al final.
                      </li>
                      <li>
                        • <strong className="text-slate-900">Compartir grabaciones de audio:</strong>{" "}
                        envía los archivos de voz originales asociados a la nota.
                      </li>
                    </ul>
                  </div>

                  <div className="rounded-2xl bg-slate-950 text-white p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div>
                      <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-300 mb-1">
                        <Archive className="w-4 h-4" />
                        Portabilidad 100% tuya
                      </div>
                      <h4 className="text-base sm:text-lg font-bold">
                        Cómo respaldar o mudar todo a otro dispositivo (.zip)
                      </h4>
                      <p className="mt-1 text-xs sm:text-sm text-slate-300 leading-relaxed">
                        En el menú principal lateral (o barra superior), elige{" "}
                        <strong>Exportar respaldo (.zip)</strong>. DuyNote empaquetará todas tus notas, carpetas con colores, etiquetas y grabaciones de audio en un único archivo <code className="px-1 bg-white/10 rounded">.zip</code> que puedes guardar en tu pendrive o nube personal y restaurar con <strong>Restaurar respaldo (.zip)</strong> en 1 clic.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
