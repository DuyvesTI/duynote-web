import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-apple-gray px-4 text-center">
      <img
        src="/duynote-icon.png"
        alt="DuyNote"
        width={56}
        height={56}
        className="w-14 h-14 rounded-2xl shadow-md mb-6"
      />
      <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-950">
        Página no encontrada
      </h1>
      <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-md">
        La sección que buscas no existe. Regresa a la página principal de DuyNote para consultar el manual o descargar la aplicación.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold px-6 py-3 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Volver a DuyNote</span>
      </Link>
    </main>
  );
}
