"use client";

import { useState } from "react";
import { ArrowLeft, Download, Menu, Sparkles, X } from "lucide-react";

const NAV_ITEMS = [
  { label: "Resumen", href: "#resumen" },
  { label: "Funciones", href: "#funciones" },
  { label: "Antes y Después", href: "#transformacion" },
  { label: "Manual de Uso", href: "#manual" },
  { label: "Configurar IA", href: "#configurar-ia" },
  { label: "FAQ", href: "#faq" },
];

export function AppleNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* 1. Top Global Bar — Discreet Apple-style ecosystem header */}
      <div className="bg-slate-950 text-slate-300 text-xs border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-9 flex items-center justify-between gap-4">
          <a
            href="https://duyvesti.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-medium text-slate-200 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-brand-400" />
            <span>DTI DuyvesTI</span>
            <span className="hidden sm:inline text-slate-500">·</span>
            <span className="hidden sm:inline text-slate-400">
              Soluciones digitales sin suscripciones
            </span>
          </a>

          <div className="flex items-center gap-3">
            <a
              href="https://duyvesti.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden md:inline hover:text-white transition-colors"
            >
              Sitio del Desarrollador
            </a>
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-brand-600/20 text-brand-300 border border-brand-500/30 font-medium">
              <Sparkles className="w-3 h-3" />
              Estable v1.2.2
            </span>
          </div>
        </div>
      </div>

      {/* 2. Sticky Product Sub-Navbar — Glassmorphism Apple Product Bar */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-200/80 supports-[backdrop-filter]:bg-white/75">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <a
            href="#resumen"
            className="flex items-center gap-2.5 group focus:outline-none"
          >
            <img
              src="/duynote-icon.png"
              alt="Ícono de DuyNote"
              width={30}
              height={30}
              className="w-7.5 h-7.5 rounded-lg shadow-sm group-hover:scale-105 transition-transform"
            />
            <div className="flex items-baseline gap-1.5">
              <span className="text-lg font-semibold tracking-tight text-slate-950">
                DuyNote
              </span>
              <span className="text-[11px] font-medium text-slate-400 hidden sm:inline">
                v1.2.2
              </span>
            </div>
          </a>

          {/* Desktop Navigation */}
          <nav
            aria-label="Navegación de DuyNote"
            className="hidden lg:flex items-center gap-6 text-xs font-medium text-slate-600"
          >
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="hover:text-brand-600 transition-colors py-1"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Right CTA + Mobile Toggle */}
          <div className="flex items-center gap-2.5">
            <a
              href="#descargas"
              className="inline-flex items-center gap-1.5 rounded-full bg-brand-600 hover:bg-brand-700 active:scale-[0.98] text-white text-xs font-medium px-4 py-1.5 shadow-sm shadow-brand-600/25 transition-all"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Descargar gratis</span>
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? "Cerrar menú" : "Abrir menú"}
              className="lg:hidden inline-flex items-center justify-center p-2 rounded-full text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            >
              {mobileOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Sheet */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-slate-200/80 bg-white/95 backdrop-blur-xl px-4 pt-2 pb-5 shadow-lg">
            <nav className="flex flex-col divide-y divide-slate-100">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="py-3 text-sm font-medium text-slate-700 hover:text-brand-600 transition-colors"
                >
                  {item.label}
                </a>
              ))}
              <a
                href="https://duyvesti.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="pt-3 text-xs font-medium text-slate-500 hover:text-brand-600 flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Volver a DTI DuyvesTI (duyvesti.vercel.app)
              </a>
            </nav>
          </div>
        )}
      </header>
    </>
  );
}
