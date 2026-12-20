"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

const FAQS = [
  {
    question:
      "¿Cómo funciona el plan gratuito y qué incluye la suscripción DuyNote Pro 15h?",
    answer:
      "Al crear tu cuenta recibes automáticamente 60 minutos gratis al mes para grabar, transcribir y generar Notas Inteligentes sin registrar tarjeta. Si grabas reuniones o clases con frecuencia, DuyNote Pro 15h te entrega 900 minutos (15 horas) mensuales por $12.990 CLP/mes en Chile o US$14/mes internacional, con prioridad de transcripción, margen de gracia de 10 minutos e historial completo de revisiones.",
  },
  {
    question:
      "¿Qué medios de pago aceptan en Chile y en el extranjero, y puedo cancelar cuando quiera?",
    answer:
      "En Chile aceptamos Mercado Pago (tarjetas de débito como CuentaRUT/Redcompra, crédito y saldo Mercado Pago) en pesos chilenos. Para usuarios fuera de Chile aceptamos Paddle (tarjetas internacionales, Apple Pay, Google Pay y PayPal) en dólares. No existen contratos de permanencia: puedes cancelar en cualquier momento y mantener tu acceso Pro hasta que termine el ciclo mensual ya pagado.",
  },
  {
    question:
      "¿Cómo graba reuniones de Google Meet, Zoom o Teams sin unir un bot a la videollamada?",
    answer:
      "Desde Chrome o Edge en tu computador, selecciona el modo 'Mic + Pestaña' antes de grabar y elige la pestaña de tu videollamada marcando 'Compartir también el audio de la pestaña'. DuyNote mezcla tu micrófono y el audio de la reunión localmente en el navegador, por lo que nunca aparece un bot externo incómodo en la sala.",
  },
  {
    question:
      "¿Qué ocurre con el audio de mis reuniones? ¿Queda guardado en servidores?",
    answer:
      "Operamos bajo política Zero-Retention para audio. Los fragmentos de voz suben cifrados temporalmente a un bucket privado en Amazon S3 solo mientras se transcriben; apenas termina la transcripción de cada segmento, el archivo de audio se elimina inmediatamente (DeleteObject), respaldado además por una regla automática de borrado máximo en 24 horas. Solo conservamos tus notas Markdown y transcripciones dentro de tu cuenta privada.",
  },
  {
    question:
      "¿Qué pasa si pierdo conexión a internet o alcanzo el límite de minutos en plena reunión?",
    answer:
      "Cada bloque de audio (~50 segundos) se guarda primero en la cola local IndexedDB de tu navegador y se reintenta automáticamente con backoff exponencial en cuanto vuelve tu conexión. Además, DuyNote incluye un margen de gracia de 10 minutos para que nunca se corte de golpe una reunión que ya estaba en curso.",
  },
  {
    question: "¿Tienen aplicación para Android, iOS o Windows?",
    answer:
      "De momento el servicio opera 100% a través de nuestra Web App moderna, accesible desde cualquier computador (Windows, macOS, Linux) y navegadores móviles. Las aplicaciones nativas para Android, iOS y Windows se encuentran planificadas como próximos lanzamientos y se sincronizarán con tu misma cuenta y suscripción.",
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="py-20 sm:py-28 bg-white dark:bg-[#06070A] transition-colors duration-300"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <div data-reveal className="text-center mb-12">
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-600 dark:text-brand-400 mb-3">
            Preguntas Frecuentes · DuyNote Cloud
          </p>
          <h2 className="text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-slate-950 dark:text-white">
            Resolvemos tus dudas
          </h2>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
            Respuestas directas sobre planes, pagos, privacidad del audio y
            captura de reuniones.
          </p>
        </div>

        <div className="space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={idx}
                className="rounded-2xl bg-apple-gray/70 dark:bg-[#11141D] hover:bg-apple-gray dark:hover:bg-[#151924] border border-slate-200/90 dark:border-white/10 transition-colors overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full text-left px-6 py-4 flex items-center justify-between gap-4 font-semibold text-slate-950 dark:text-white text-sm sm:text-base"
                >
                  <span>{item.question}</span>
                  <ChevronDown
                    className={`w-5 h-5 shrink-0 transition-transform duration-300 ${
                      isOpen
                        ? "rotate-180 text-brand-600 dark:text-brand-400"
                        : "text-slate-400"
                    }`}
                  />
                </button>
                <div
                  style={{
                    gridTemplateRows: isOpen ? "1fr" : "0fr",
                  }}
                  className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                    isOpen ? "opacity-100" : "opacity-0"
                  }`}
                >
                  <div className="overflow-hidden min-h-0">
                    <p className="px-6 pb-5 pt-3 border-t border-slate-200/70 dark:border-white/10 text-sm text-slate-600 dark:text-slate-200 leading-relaxed">
                      {item.answer}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
