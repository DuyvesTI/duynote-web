import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  CreditCard,
  FileText,
  Scale,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";

export const metadata: Metadata = {
  title: "Términos y Condiciones — DuyNote Cloud | DTI DuyvesTI",
  description:
    "Términos y Condiciones de uso y suscripción de DuyNote Cloud (DTI DuyvesTI). Planes, cuotas mensuales, facturación con Mercado Pago y Lemon Squeezy, cancelación y propiedad intelectual.",
};

export default function TermsOfServicePage() {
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
                DuyNote Cloud · Términos
              </span>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 py-12 sm:py-16 px-4 sm:px-6">
        <article className="max-w-3xl mx-auto bg-white dark:bg-[#11141D] rounded-3xl border border-slate-200/90 dark:border-white/10 shadow-apple p-7 sm:p-11">
          <div className="border-b border-slate-100 dark:border-white/10 pb-7">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-50 dark:bg-brand-500/15 border border-brand-200 dark:border-brand-400/25 text-brand-700 dark:text-brand-300 text-xs font-semibold mb-4">
              <Scale className="w-3.5 h-3.5" />
              <span>Condiciones de Uso y Suscripción SaaS</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 dark:text-white">
              Términos y Condiciones del Servicio
            </h1>

            <p className="mt-2 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Plataforma: <strong>DuyNote Cloud</strong> · Operado por{" "}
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

          <div className="mt-8 space-y-8 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed [&_h2]:text-slate-950 dark:[&_h2]:text-white [&_ul]:text-slate-600 dark:[&_ul]:text-slate-300 [&_strong]:dark:text-white">
            <section>
              <h2 className="text-lg sm:text-xl font-bold text-slate-950 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-brand-600 shrink-0" />
                1. Descripción del servicio
              </h2>
              <p className="mt-2">
                <strong>DuyNote Cloud</strong> es una aplicación web (SaaS) que
                permite capturar audio desde tu micrófono o pestaña del
                navegador, transcribirlo automáticamente y generar Notas
                Inteligentes estructuradas en Markdown mediante Inteligencia
                Artificial. Al registrarte o utilizar la plataforma, aceptas
                estos Términos y nuestra{" "}
                <Link
                  href="/privacidad"
                  className="text-brand-600 font-medium hover:underline"
                >
                  Política de Privacidad
                </Link>
                .
              </p>
            </section>

            <section>
              <h2 className="text-lg sm:text-xl font-bold text-slate-950 flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-brand-600 shrink-0" />
                2. Cuenta de usuario y seguridad
              </h2>
              <p className="mt-2">
                El acceso a DuyNote Cloud requiere una cuenta personal creada
                mediante correo electrónico o Google (Amazon Cognito). Eres
                responsable de mantener la confidencialidad de tus credenciales
                y de toda la actividad que ocurra bajo tu cuenta.
              </p>
            </section>

            <section>
              <h2 className="text-lg sm:text-xl font-bold text-slate-950 flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-brand-600 shrink-0" />
                3. Planes, cuotas mensuales, pagos y cancelación
              </h2>
              <ul className="mt-3 space-y-2 list-disc list-inside text-sm text-slate-600">
                <li>
                  <strong>Plan Starter Gratis:</strong> incluye{" "}
                  <strong>60 minutos mensuales</strong> de transcripción y
                  generación de Notas Inteligentes sin costo.
                </li>
                <li>
                  <strong>Plan DuyNote Pro 15h:</strong> suscripción mensual
                  renovable automáticamente que incluye{" "}
                  <strong>900 minutos (15 horas)</strong> mensuales por{" "}
                  <strong>$12.990 CLP/mes</strong> en Chile (procesado vía{" "}
                  <strong>Mercado Pago</strong>) o <strong>US$14/mes</strong>{" "}
                  para clientes internacionales (procesado vía{" "}
                  <strong>Lemon Squeezy</strong>).
                </li>
                <li>
                  <strong>Margen de gracia:</strong> otorgamos un margen
                  operativo adicional (hasta 10 minutos) para evitar interrumpir
                  bruscamente una reunión ya iniciada al alcanzar el límite del
                  ciclo.
                </li>
                <li>
                  <strong>Cancelación sin permanencia:</strong> puedes cancelar
                  tu suscripción Pro en cualquier momento antes de la fecha de
                  renovación. Al cancelar, no se realizarán nuevos cobros y
                  conservarás tus beneficios Pro hasta que finalice el período
                  mensual ya pagado. Los ciclos ya iniciados no tienen reembolso
                  proporcional, salvo exigencia legal aplicable.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-lg sm:text-xl font-bold text-slate-950 flex items-center gap-2">
                <FileText className="w-5 h-5 text-brand-600 shrink-0" />
                4. Propiedad intelectual de tus notas
              </h2>
              <p className="mt-2">
                <strong>Tus notas y transcripciones te pertenecen al 100%.</strong>{" "}
                DTI DuyvesTI no reclama propiedad alguna sobre el contenido que
                escribas, grabes o generes dentro de DuyNote Cloud, y únicamente
                lo procesa de forma automatizada para prestarte el servicio
                solicitado.
              </p>
            </section>

            <section>
              <h2 className="text-lg sm:text-xl font-bold text-slate-950 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-brand-600 shrink-0" />
                5. Uso responsable y consentimiento de grabación
              </h2>
              <p className="mt-2">
                Eres el único responsable de cumplir con las leyes aplicables en
                tu país o empresa respecto de la grabación de conversaciones y
                reuniones, incluyendo informar u obtener el consentimiento de
                los participantes cuando corresponda. Queda prohibido utilizar
                la plataforma para fines ilícitos, abuso automatizado de cuotas
                o ingeniería inversa del servicio.
              </p>
            </section>

            <section>
              <h2 className="text-lg sm:text-xl font-bold text-slate-950">
                6. Disponibilidad y soporte
              </h2>
              <p className="mt-2">
                Trabajamos para mantener una alta disponibilidad del servicio y
                de sus motores de IA con conmutación automática entre modelos.
                Sin embargo, al depender de servicios de terceros e internet, el
                servicio se provee “tal cual” sin garantía absoluta de ausencia
                de interrupciones temporales. Para soporte o consultas sobre tu
                facturación, contáctanos en{" "}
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
              <p className="text-xs text-slate-500">
                DTI DuyvesTI · Santiago, Chile
              </p>
              <Link
                href="/privacidad"
                className="inline-flex items-center justify-center rounded-full border border-slate-300 bg-slate-50 hover:bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-800 transition-colors shrink-0"
              >
                Ver Política de Privacidad →
              </Link>
            </section>
          </div>
        </article>
      </main>

      <footer className="py-6 text-center text-xs text-slate-500 dark:text-slate-400 border-t border-slate-200/70 dark:border-white/10 bg-white dark:bg-[#0B0D12]">
        © {new Date().getFullYear()} DTI DuyvesTI · DuyNote Cloud
      </footer>
    </div>
  );
}
