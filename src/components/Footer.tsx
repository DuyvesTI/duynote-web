import Link from "next/link";
import { ArrowUpRight, ExternalLink, ShieldCheck } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-400 border-t border-slate-800">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
        {/* Top Corporate Banner */}
        <div className="rounded-3xl bg-gradient-to-r from-brand-900/50 via-slate-900 to-slate-900 border border-brand-500/25 p-6 sm:p-8 mb-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-brand-300 mb-2">
              <ShieldCheck className="w-4 h-4" />
              <span>Sello Oficial DTI DuyvesTI</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Desarrollado por DTI DuyvesTI — Ingeniería de software y
              soluciones cloud hechas en Chile.
            </h3>
            <p className="mt-1.5 text-sm text-slate-300 max-w-2xl">
              ¿Necesitas una plataforma web SaaS, integraciones con IA o
              software a medida para tu empresa? Conoce nuestro trabajo.
            </p>
          </div>

          <a
            href="https://duyvesti.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 inline-flex items-center gap-2 rounded-full bg-white hover:bg-slate-100 text-slate-950 font-semibold text-sm px-5 py-3 transition-colors"
          >
            <span>Visitar duyvesti.vercel.app</span>
            <ArrowUpRight className="w-4 h-4 text-brand-600" />
          </a>
        </div>

        {/* Footer Columns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-slate-800/80 text-sm">
          <div>
            <div className="flex items-center gap-2.5 text-white font-semibold text-base mb-3">
              <img
                src="/duynote-icon.png"
                alt="Ícono de DuyNote"
                width={28}
                height={28}
                className="w-7 h-7 rounded-lg"
              />
              <span>DuyNote Cloud</span>
            </div>
            <p className="text-xs leading-relaxed text-slate-400">
              Plataforma web de grabación, transcripción y generación en vivo de
              Notas Inteligentes para reuniones y clases, con privacidad
              Zero-Retention en audio.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200 mb-3">
              Producto
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <a
                  href="#resumen"
                  className="hover:text-white transition-colors"
                >
                  Resumen general
                </a>
              </li>
              <li>
                <a
                  href="#funciones"
                  className="hover:text-white transition-colors"
                >
                  Ventajas DuyNote Cloud
                </a>
              </li>
              <li>
                <a
                  href="#transformacion"
                  className="hover:text-white transition-colors"
                >
                  Plantillas IA Antes y Después
                </a>
              </li>
              <li>
                <a
                  href="#precios"
                  className="hover:text-white transition-colors"
                >
                  Planes y Suscripción
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200 mb-3">
              Recursos
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <a
                  href="#como-funciona"
                  className="hover:text-white transition-colors"
                >
                  Cómo funciona paso a paso
                </a>
              </li>
              <li>
                <a
                  href="#plataformas"
                  className="hover:text-white transition-colors"
                >
                  Web App y Próximos lanzamientos
                </a>
              </li>
              <li>
                <a href="#faq" className="hover:text-white transition-colors">
                  Preguntas frecuentes (FAQ)
                </a>
              </li>
              <li>
                <Link
                  href="/login"
                  className="hover:text-white transition-colors font-medium text-slate-200"
                >
                  Acceder a mi cuenta
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200 mb-3">
              Legal y DTI DuyvesTI
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link
                  href="/privacidad"
                  className="hover:text-white transition-colors font-medium text-slate-200"
                >
                  Política de Privacidad
                </Link>
              </li>
              <li>
                <Link
                  href="/terminos"
                  className="hover:text-white transition-colors font-medium text-slate-200"
                >
                  Términos del Servicio
                </Link>
              </li>
              <li>
                <a
                  href="https://duyvesti.vercel.app/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-white transition-colors"
                >
                  <span>Sitio Oficial DTI DuyvesTI</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </li>
              <li>
                <a
                  href="mailto:duyvesti@gmail.com"
                  className="hover:text-white transition-colors"
                >
                  Contacto: duyvesti@gmail.com
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>
            © {new Date().getFullYear()} DTI DuyvesTI · DuyNote Cloud. Todos los
            derechos reservados.
          </p>
          <p>Hecho en Chile · Audio efímero con privacidad por diseño.</p>
        </div>
      </div>
    </footer>
  );
}
