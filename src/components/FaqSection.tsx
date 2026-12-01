import { ChevronDown } from "lucide-react";

const FAQS = [
  {
    question: "¿DuyNote cobra alguna suscripción mensual o tiene límites ocultos?",
    answer:
      "No. DuyNote es 100% libre de pagos mensuales a DTI DuyvesTI. Puedes crear infinitas notas, carpetas, grabaciones y respaldos locales sin pagar nada. Para la transcripción y el enriquecimiento inteligente, conectas directamente tu propia cuenta gratuita de Google Gemini, Groq, OpenRouter (en 1 clic) o incluso tu propio servidor local con Ollama.",
  },
  {
    question: "¿Dónde se guardan mis notas, grabaciones de voz y claves API?",
    answer:
      "Tus notas, carpetas y grabaciones de audio viven localmente en el almacenamiento interno de tu dispositivo dentro de una base de datos SQLite con índice FTS5. Tus claves API nunca se guardan en texto plano: se almacenan cifradas mediante el llavero seguro nativo de cada sistema operativo (Android Keystore, iOS Keychain y Credential Locker en Windows).",
  },
  {
    question:
      "¿Por qué se detuvo el audio al bloquear la pantalla de mi teléfono Android y cómo lo evito?",
    answer:
      "DuyNote incluye un servicio nativo en primer plano (RecordingForegroundService) diseñado para grabar con pantalla apagada. Sin embargo, algunas capas de fabricantes (Xiaomi MIUI/HyperOS, Samsung, Honor) cierran procesos para ahorrar energía si no das permiso. Para solucionarlo definitivamente: 1) Acepta el permiso de Notificaciones de DuyNote, y 2) Entra en Ajustes → Aplicaciones → DuyNote → Batería y marca 'Sin restricciones'.",
  },
  {
    question: "¿Puedo grabar una clase o reunión presencial si no tengo Wi-Fi ni datos móviles?",
    answer:
      "Sí, por supuesto. Al tocar 'Grabar' sin conexión o sin motor configurado, elige la opción 'Solo guardar audio'. DuyNote capturará toda la sesión en tu dispositivo y marcará ese audio como 'Pendiente de IA'. Cuando regreses a casa o tengas internet, abre la lista de audios de la nota y pulsa 'Reprocesar' para transcribirlo y estructurarlo.",
  },
  {
    question:
      "¿Qué ocurre si un modelo gratuito en la nube está saturado (error 503 o 404)?",
    answer:
      "DuyNote cuenta con un motor de Auto-Curación integrado. Si el modelo seleccionado en Gemini, Groq u OpenRouter devuelve saturación temporal (503) o cambia de identificador (404), la aplicación prueba automáticamente modelos alternativos compatibles de tu misma cuenta para completar tu nota sin que pierdas tu grabación.",
  },
  {
    question:
      "¿La IA puede borrar por accidente los apuntes que escribí a mano antes de grabar?",
    answer:
      "No. Primero, las instrucciones de enriquecimiento de DuyNote están diseñadas para conservar e integrar tus apuntes previos con lo dicho en el audio. Segundo, antes de sobrescribir definitivamente, dispones del visor 'Ver Diff / Transcripción' y de una pila de 'Deshacer' multinivel que restaura tu texto previo al instante.",
  },
];

export function FaqSection() {
  return (
    <section id="faq" className="py-20 sm:py-28 bg-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <div data-reveal className="text-center mb-12">
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-600 mb-3">
            Centro de Ayuda y Solución de Problemas
          </p>
          <h2 className="text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-slate-950">
            Preguntas frecuentes
          </h2>
          <p className="mt-3 text-base text-slate-600">
            Respuestas claras sobre privacidad, grabación móvil, modelos de IA y respaldos.
          </p>
        </div>

        <div className="space-y-3">
          {FAQS.map((item, idx) => (
            <details
              key={idx}
              open={idx === 0}
              className="group rounded-2xl bg-apple-gray/70 hover:bg-apple-gray border border-slate-200/90 px-6 py-4 transition-colors"
            >
              <summary className="cursor-pointer flex items-center justify-between gap-4 font-semibold text-slate-950 text-sm sm:text-base select-none">
                <span>{item.question}</span>
                <ChevronDown className="w-5 h-5 text-slate-400 shrink-0 transition-transform duration-200 group-open:rotate-180 group-open:text-brand-600" />
              </summary>
              <p className="mt-3 pt-3 border-t border-slate-200/70 text-sm text-slate-600 leading-relaxed">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
