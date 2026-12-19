import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  Cloud,
  Cookie,
  Cpu,
  CreditCard,
  Lock,
  Mic,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";

export const metadata: Metadata = {
  title: "Política de Privacidad — DuyNote Cloud | DTI DuyvesTI",
  description:
    "Política de Privacidad oficial de DuyNote Cloud (DTI DuyvesTI). Conoce cómo protegemos tus notas en la nube, nuestra política Zero-Retention de audio en Amazon S3 y el procesamiento seguro de pagos.",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-apple-gray dark:bg-[#06070A] text-slate-900 dark:text-slate-100 flex flex-col transition-colors duration-300">
      {/* Minimal Header */}
      <header className="sticky top-0 z-40 bg-white/85 dark:bg-[#06070A]/85 backdrop-blur-xl border-b border-slate-200/80 dark:border-white/10">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:text-brand-600 dark:hover:text-brand-400 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver a DuyNote</span>
          </Link>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2">
              <img
                src="/duynote-icon.png"
                alt="Ícono de DuyNote"
                width={24}
                height={24}
                className="w-6 h-6 rounded-md"
              />
              <span className="text-xs font-semibold text-slate-900 dark:text-white">
                DuyNote Cloud · Privacidad
              </span>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 py-12 sm:py-16 px-4 sm:px-6">
        <article className="max-w-3xl mx-auto bg-white dark:bg-[#11141D] rounded-3xl border border-slate-200/90 dark:border-white/10 shadow-apple p-7 sm:p-11">
          {/* Title & Metadata */}
          <div className="border-b border-slate-100 dark:border-white/10 pb-7">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-50 dark:bg-brand-500/15 border border-brand-200 dark:border-brand-400/25 text-brand-700 dark:text-brand-300 text-xs font-semibold mb-4">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Documento Oficial de Privacidad · SaaS</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 dark:text-white">
              Política de Privacidad de DuyNote Cloud
            </h1>

            <p className="mt-2 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Servicio: <strong>DuyNote Cloud (Web App / PWA)</strong> ·
              Responsable:{" "}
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

          {/* Highlight Summary Box (3 SaaS Pillars) */}
          <section
            aria-label="Resumen clave de privacidad"
            className="mt-7 rounded-2xl bg-slate-950 text-white p-6 space-y-4"
          >
            <h2 className="text-sm font-bold uppercase tracking-wider text-brand-300">
              Resumen transparente en 3 pilares
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs sm:text-sm">
              <div className="rounded-xl bg-white/5 border border-white/10 p-4">
                <Trash2 className="w-5 h-5 text-emerald-400 mb-2" />
                <p className="font-semibold text-white">
                  1. Audio Efímero (Zero-Retention)
                </p>
                <p className="mt-1 text-slate-300 text-xs leading-relaxed">
                  Los fragmentos de audio suben a Amazon S3 privado y se
                  eliminan automáticamente apenas termina su transcripción
                  (máximo 24h por regla de seguridad).
                </p>
              </div>

              <div className="rounded-xl bg-white/5 border border-white/10 p-4">
                <Lock className="w-5 h-5 text-brand-400 mb-2" />
                <p className="font-semibold text-white">
                  2. Cuenta y Notas Aisladas
                </p>
                <p className="mt-1 text-slate-300 text-xs leading-relaxed">
                  Autenticación con Amazon Cognito y base de datos PostgreSQL
                  cifrada en tránsito (TLS) y en reposo, aislada estrictamente
                  por usuario.
                </p>
              </div>

              <div className="rounded-xl bg-white/5 border border-white/10 p-4">
                <CreditCard className="w-5 h-5 text-sky-400 mb-2" />
                <p className="font-semibold text-white">
                  3. Pagos Seguros Externos
                </p>
                <p className="mt-1 text-slate-300 text-xs leading-relaxed">
                  Procesados exclusivamente por Mercado Pago (Chile) y Lemon
                  Squeezy (Internacional). DuyNote jamás almacena datos de tu
                  tarjeta.
                </p>
              </div>
            </div>
          </section>

          {/* Detailed Sections */}
          <div className="mt-9 space-y-8 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed [&_h2]:text-slate-950 dark:[&_h2]:text-white [&_ul]:text-slate-600 dark:[&_ul]:text-slate-300 [&_code]:dark:bg-white/10 [&_code]:dark:text-slate-200 [&_strong]:dark:text-white">
            <section>
              <h2 className="text-lg sm:text-xl font-bold text-slate-950 flex items-center gap-2">
                <Cloud className="w-5 h-5 text-brand-600 shrink-0" />
                1. Responsable y datos que recopilamos
              </h2>
              <p className="mt-2">
                <strong>DTI DuyvesTI</strong> opera la plataforma web{" "}
                <strong>DuyNote Cloud</strong>. Para prestarte el servicio de
                grabación, transcripción y organización de notas inteligentes
                recopilamos únicamente los datos estrictamente necesarios:
              </p>
              <ul className="mt-3 space-y-1.5 list-disc list-inside text-sm text-slate-600">
                <li>
                  <strong>Datos de cuenta:</strong> correo electrónico, nombre
                  opcional e identificador único gestionado mediante{" "}
                  <strong>Amazon Cognito</strong> (incluyendo inicio de sesión
                  con Google si el usuario lo elige).
                </li>
                <li>
                  <strong>Contenido del usuario:</strong> carpetas, etiquetas,
                  notas en formato Markdown, transcripciones de texto e
                  historial de revisiones Diff que creas dentro de tu cuenta.
                </li>
                <li>
                  <strong>Datos de consumo y suscripción:</strong> registro de
                  segundos de transcripción utilizados en el ciclo mensual para
                  calcular tu cuota y estado de suscripción (plan Starter o Pro
                  15h).
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-lg sm:text-xl font-bold text-slate-950 flex items-center gap-2">
                <Mic className="w-5 h-5 text-brand-600 shrink-0" />
                2. Permisos de micrófono/pestaña y Política Zero-Retention de Audio
              </h2>
              <p className="mt-2">
                DuyNote solo solicita acceso a tu micrófono o al audio de una
                pestaña de videollamada (Google Meet, Zoom, Teams) cuando pulsas
                explícitamente el botón <strong>Grabar</strong>. Jamás capturamos
                audio en segundo plano sin tu acción directa.
              </p>
              <ul className="mt-3 space-y-1.5 list-disc list-inside text-sm text-slate-600">
                <li>
                  Mientras grabas, tu navegador respalda temporalmente cada
                  bloque de audio en <strong>IndexedDB</strong> local para
                  protegerte ante caídas de red, y lo elimina de tu navegador en
                  cuanto se confirma su transcripción.
                </li>
                <li>
                  Cada bloque sube de forma cifrada (HTTPS) directo a un bucket
                  privado en <strong>Amazon S3</strong> mediante URLs firmadas
                  de corta duración.
                </li>
                <li>
                  Apenas el servidor transcribe el segmento, ejecuta un borrado
                  inmediato del objeto de audio (
                  <code className="px-1 bg-slate-100 rounded text-xs">
                    DeleteObject
                  </code>
                  ). Adicionalmente, el bucket cuenta con una regla automática
                  de expiración máxima de <strong>24 horas</strong> como segunda
                  capa de seguridad.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-lg sm:text-xl font-bold text-slate-950 flex items-center gap-2">
                <Cpu className="w-5 h-5 text-brand-600 shrink-0" />
                3. Proveedores de infraestructura e Inteligencia Artificial
              </h2>
              <p className="mt-2">
                Para entregar transcripción y redacción rápida de notas con alta
                disponibilidad utilizamos subencargados técnicos de estándar
                empresarial, siempre bajo conexiones cifradas:
              </p>
              <ul className="mt-3 space-y-1.5 list-disc list-inside text-sm text-slate-600">
                <li>
                  <strong>Amazon Web Services (AWS Amplify, Cognito y S3):</strong>{" "}
                  alojamiento web, autenticación segura y almacenamiento efímero
                  de fragmentos de audio.
                </li>
                <li>
                  <strong>PostgreSQL gestionado (Neon):</strong> almacenamiento
                  de tus notas, carpetas y transcripciones aisladas por{" "}
                  <code className="px-1 bg-slate-100 rounded text-xs">
                    user_id
                  </code>
                  .
                </li>
                <li>
                  <strong>APIs de IA (Groq / proveedores LLM equivalentes):</strong>{" "}
                  procesamiento del audio para transcripción (Whisper) y
                  generación de minutas Markdown. No vendemos tus datos ni los
                  cedemos para publicidad.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-lg sm:text-xl font-bold text-slate-950 flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-brand-600 shrink-0" />
                4. Procesamiento de pagos y suscripciones
              </h2>
              <p className="mt-2">
                Cuando contratas el plan <strong>DuyNote Pro 15h</strong>, el
                cobro se realiza en la pasarela certificada correspondiente a tu
                región: <strong>Mercado Pago</strong> (pagos en CLP en Chile) o{" "}
                <strong>Lemon Squeezy</strong> (pagos internacionales en USD).
                DuyNote únicamente recibe el estado de tu suscripción (activa,
                renovada o cancelada) y nunca tiene acceso a los números
                completos de tus tarjetas ni códigos de seguridad.
              </p>
            </section>

            <section>
              <h2 className="text-lg sm:text-xl font-bold text-slate-950 flex items-center gap-2">
                <Cookie className="w-5 h-5 text-brand-600 shrink-0" />
                5. Cookies y almacenamiento local
              </h2>
              <p className="mt-2">
                Utilizamos cookies estrictamente necesarias (incluyendo cookies{" "}
                <code className="px-1 bg-slate-100 rounded text-xs">
                  HttpOnly
                </code>{" "}
                para mantener tu sesión autenticada de forma segura) y{" "}
                <code className="px-1 bg-slate-100 rounded text-xs">
                  localStorage
                </code>{" "}
                /{" "}
                <code className="px-1 bg-slate-100 rounded text-xs">
                  IndexedDB
                </code>{" "}
                para recordar tu preferencia de tema (claro/oscuro) y proteger
                fragmentos de audio offline. No incluimos rastreadores de
                publicidad de terceros.
              </p>
            </section>

            <section>
              <h2 className="text-lg sm:text-xl font-bold text-slate-950 flex items-center gap-2">
                <Trash2 className="w-5 h-5 text-brand-600 shrink-0" />
                6. Tus derechos y eliminación de datos
              </h2>
              <p className="mt-2">
                Conservas el control total sobre tu información: puedes editar o
                eliminar notas y carpetas en cualquier momento desde la Web App,
                y solicitar el acceso, rectificación o eliminación definitiva de
                tu cuenta completa escribiendo a{" "}
                <a
                  href="mailto:duyvesti@gmail.com"
                  className="text-brand-600 font-medium hover:underline"
                >
                  duyvesti@gmail.com
                </a>
                .
              </p>
            </section>

            <section className="pt-6 border-t border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-slate-950">
                  7. Contacto y Términos del Servicio
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Consultas de privacidad:{" "}
                  <a
                    href="mailto:duyvesti@gmail.com"
                    className="text-brand-600 font-medium hover:underline"
                  >
                    duyvesti@gmail.com
                  </a>
                </p>
              </div>
              <Link
                href="/terminos"
                className="inline-flex items-center justify-center rounded-full border border-slate-300 bg-slate-50 hover:bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-800 transition-colors shrink-0"
              >
                Leer Términos del Servicio →
              </Link>
            </section>
          </div>
        </article>
      </main>

      {/* Simple Footer */}
      <footer className="py-6 text-center text-xs text-slate-500 dark:text-slate-400 border-t border-slate-200/70 dark:border-white/10 bg-white dark:bg-[#0B0D12]">
        © {new Date().getFullYear()} DTI DuyvesTI · DuyNote Cloud
      </footer>
    </div>
  );
}
