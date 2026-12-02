import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  Cpu,
  HardDrive,
  Lock,
  Mic,
  ServerOff,
  ShieldCheck,
  Trash2,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Política de Privacidad — DuyNote | DTI DuyvesTI",
  description:
    "Política de Privacidad oficial de DuyNote (com.duyvesti.duynote). Tus notas y grabaciones de voz se guardan localmente en tu dispositivo; DuyNote no opera servidores propios de almacenamiento.",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-apple-gray text-slate-900 flex flex-col">
      {/* Minimal Apple-style Header */}
      <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-xl border-b border-slate-200/80">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-700 hover:text-brand-600 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver a DuyNote</span>
          </Link>

          <div className="flex items-center gap-2">
            <img
              src="/duynote-icon.png"
              alt="Ícono de DuyNote"
              width={24}
              height={24}
              className="w-6 h-6 rounded-md"
            />
            <span className="text-xs font-semibold text-slate-900">
              DuyNote · Privacidad
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 py-12 sm:py-16 px-4 sm:px-6">
        <article className="max-w-3xl mx-auto bg-white rounded-3xl border border-slate-200/90 shadow-apple p-7 sm:p-11">
          {/* Title & Metadata */}
          <div className="border-b border-slate-100 pb-7">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-50 border border-brand-200 text-brand-700 text-xs font-semibold mb-4">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Documento Oficial de Privacidad</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-950">
              Política de Privacidad de DuyNote
            </h1>

            <p className="mt-2 text-xs sm:text-sm text-slate-500">
              Aplicación: <strong>DuyNote</strong> (<code className="px-1.5 py-0.5 bg-slate-100 rounded">com.duyvesti.duynote</code>) · Desarrollador:{" "}
              <a
                href="https://duyvesti.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-brand-600 font-medium hover:underline"
              >
                DTI DuyvesTI
              </a>{" "}
              · Última actualización: Diciembre de 2026
            </p>
          </div>

          {/* Highlight Summary Box (Direct, crystal-clear 3 pillars) */}
          <section
            aria-label="Resumen clave de privacidad"
            className="mt-7 rounded-2xl bg-slate-950 text-white p-6 space-y-4"
          >
            <h2 className="text-sm font-bold uppercase tracking-wider text-brand-300">
              Resumen transparente en 3 puntos
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs sm:text-sm">
              <div className="rounded-xl bg-white/5 border border-white/10 p-4">
                <HardDrive className="w-5 h-5 text-brand-400 mb-2" />
                <p className="font-semibold text-white">1. 100% en tu dispositivo</p>
                <p className="mt-1 text-slate-300 text-xs leading-relaxed">
                  Tus notas, carpetas y grabaciones de voz se guardan localmente en el almacenamiento interno de tu propio dispositivo.
                </p>
              </div>

              <div className="rounded-xl bg-white/5 border border-white/10 p-4">
                <ServerOff className="w-5 h-5 text-emerald-400 mb-2" />
                <p className="font-semibold text-white">2. Sin servidores propios</p>
                <p className="mt-1 text-slate-300 text-xs leading-relaxed">
                  DuyNote no tiene ni opera servidores propios que almacenen, lean, sincronicen o vendan tus notas ni tus audios.
                </p>
              </div>

              <div className="rounded-xl bg-white/5 border border-white/10 p-4">
                <Cpu className="w-5 h-5 text-sky-400 mb-2" />
                <p className="font-semibold text-white">3. Tú eliges tu propia IA</p>
                <p className="mt-1 text-slate-300 text-xs leading-relaxed">
                  El audio y texto solo se envían al proveedor de IA que tú mismo decidas conectar (como Google Gemini, Groq u OpenRouter).
                </p>
              </div>
            </div>
          </section>

          {/* Detailed Sections */}
          <div className="mt-9 space-y-8 text-sm sm:text-base text-slate-700 leading-relaxed">
            <section>
              <h2 className="text-lg sm:text-xl font-bold text-slate-950 flex items-center gap-2">
                <HardDrive className="w-5 h-5 text-brand-600 shrink-0" />
                1. Almacenamiento local en el dispositivo del usuario
              </h2>
              <p className="mt-2">
                DuyNote está diseñada bajo una arquitectura <strong>local-first</strong>. Todas las notas escritas en Markdown, carpetas, etiquetas, transcripciones y archivos de grabación de voz se almacenan directamente en la memoria interna privada de tu dispositivo mediante una base de datos SQLite local. No exigimos crear cuentas de usuario, iniciar sesión ni entregar datos personales para utilizar la aplicación.
              </p>
            </section>

            <section>
              <h2 className="text-lg sm:text-xl font-bold text-slate-950 flex items-center gap-2">
                <ServerOff className="w-5 h-5 text-brand-600 shrink-0" />
                2. Ausencia de servidores propios y cero rastreo
              </h2>
              <p className="mt-2">
                <strong>DTI DuyvesTI / DuyNote no cuenta con servidores propios que recopilen o almacenen el contenido de tus notas o grabaciones.</strong> La aplicación no incluye SDKs de publicidad, rastreadores de comportamiento ni telemetría oculta, ni comercializa información de sus usuarios con terceros.
              </p>
            </section>

            <section>
              <h2 className="text-lg sm:text-xl font-bold text-slate-950 flex items-center gap-2">
                <Mic className="w-5 h-5 text-brand-600 shrink-0" />
                3. Permiso de micrófono y grabación con pantalla bloqueada
              </h2>
              <p className="mt-2">
                DuyNote solicita acceso al micrófono del dispositivo (<code className="px-1.5 py-0.5 bg-slate-100 rounded text-xs">RECORD_AUDIO</code>) y al servicio en primer plano con notificación visible únicamente cuando el usuario pulsa de forma explícita el botón <strong>Grabar</strong>. Esto permite capturar la nota de voz de manera continua incluso si el usuario bloquea la pantalla o cambia de aplicación. La aplicación jamás activa el micrófono sin acción directa del usuario.
              </p>
            </section>

            <section>
              <h2 className="text-lg sm:text-xl font-bold text-slate-950 flex items-center gap-2">
                <Cpu className="w-5 h-5 text-brand-600 shrink-0" />
                4. Envío de audio y texto al proveedor de IA elegido por el usuario
              </h2>
              <p className="mt-2">
                Cuando el usuario activa las funciones opcionales de transcripción y enriquecimiento inteligente, el archivo de audio de la nota y los apuntes asociados se transmiten de forma cifrada (HTTPS) <strong>directamente desde el dispositivo del usuario hacia la API oficial del proveedor de Inteligencia Artificial que el propio usuario haya configurado</strong> (por ejemplo: <strong>Google Gemini</strong>, <strong>Groq</strong>, <strong>OpenRouter</strong>, OpenAI, Anthropic o un servidor local propio como Ollama), con el único propósito de devolver la transcripción y estructurar el texto.
              </p>
              <ul className="mt-3 space-y-1.5 list-disc list-inside text-sm text-slate-600">
                <li>
                  Si el usuario selecciona la opción <strong>“Solo guardar audio”</strong>, ningún audio ni texto se envía por internet.
                </li>
                <li>
                  El procesamiento realizado por el proveedor externo elegido está sujeto a las políticas de privacidad y condiciones del respectivo servicio conectado por el usuario (Google, Groq, OpenRouter, etc.).
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-lg sm:text-xl font-bold text-slate-950 flex items-center gap-2">
                <Lock className="w-5 h-5 text-brand-600 shrink-0" />
                5. Seguridad de credenciales y compartición iniciada por el usuario
              </h2>
              <p className="mt-2">
                Las claves API o tokens OAuth que el usuario decida conectar se resguardan exclusivamente en el almacenamiento seguro cifrado del sistema operativo (como <em>Android Keystore</em> o <em>iOS Keychain</em>) y nunca se envían a DTI DuyvesTI. Asimismo, las funciones para compartir apuntes (WhatsApp, correo electrónico, exportación <code className="px-1 bg-slate-100 rounded text-xs">.md</code> o copia de seguridad <code className="px-1 bg-slate-100 rounded text-xs">.zip</code>) solo se ejecutan cuando el usuario las acciona manualmente.
              </p>
            </section>

            <section>
              <h2 className="text-lg sm:text-xl font-bold text-slate-950 flex items-center gap-2">
                <Trash2 className="w-5 h-5 text-brand-600 shrink-0" />
                6. Control total y eliminación de datos
              </h2>
              <p className="mt-2">
                Dado que toda la información reside en tu dispositivo, tienes control absoluto sobre ella en todo momento: puedes borrar notas individuales, eliminar grabaciones de audio, desconectar tus claves API desde <em>Configuración de Voz e IA</em> o eliminar la totalidad de los datos desinstalando la aplicación o borrando el almacenamiento de la app en los ajustes de tu sistema.
              </p>
            </section>

            <section className="pt-6 border-t border-slate-200/80">
              <h2 className="text-lg font-bold text-slate-950">
                7. Contacto del desarrollador
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Si tienes cualquier consulta relacionada con esta Política de Privacidad o con el funcionamiento de <strong>DuyNote</strong>, puedes contactar directamente a <strong>DTI DuyvesTI</strong> a través de:
              </p>
              <ul className="mt-2 space-y-1 text-sm font-medium text-slate-800">
                <li>
                  • Correo electrónico:{" "}
                  <a
                    href="mailto:duyvesti@gmail.com"
                    className="text-brand-600 hover:underline"
                  >
                    duyvesti@gmail.com
                  </a>
                </li>
                <li>
                  • Sitio web oficial:{" "}
                  <a
                    href="https://duyvesti.vercel.app/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-brand-600 hover:underline"
                  >
                    https://duyvesti.vercel.app/
                  </a>
                </li>
              </ul>
            </section>
          </div>
        </article>
      </main>

      {/* Simple Footer */}
      <footer className="py-6 text-center text-xs text-slate-500 border-t border-slate-200/70 bg-white">
        © {new Date().getFullYear()} DTI DuyvesTI · DuyNote (com.duyvesti.duynote)
      </footer>
    </div>
  );
}
