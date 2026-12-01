import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#2563EB",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://duyvesti.vercel.app"),
  title: "DuyNote — Notas con Voz, Markdown e IA sin suscripciones | DTI DuyvesTI",
  description:
    "Bloc de notas multiplataforma local-first en Markdown con grabación de voz en pantalla bloqueada, enriquecimiento en vivo con tu propia IA y $0 en suscripciones mensuales. Incluye Manual de Usuario oficial v1.2.2.",
  keywords: [
    "DuyNote",
    "DTI DuyvesTI",
    "notas con voz",
    "markdown",
    "transcripción con IA",
    "apuntes inteligentes",
    "sin suscripciones",
    "Gemini gratis",
    "Groq Whisper",
    "OpenRouter",
    "bloc de notas local-first",
  ],
  authors: [{ name: "DTI DuyvesTI", url: "https://duyvesti.vercel.app/" }],
  creator: "DTI DuyvesTI",
  publisher: "DTI DuyvesTI",
  icons: {
    icon: "/duynote-icon.png",
    apple: "/duynote-icon.png",
  },
  openGraph: {
    type: "website",
    locale: "es_CL",
    url: "https://duyvesti.vercel.app/duynote",
    siteName: "DuyNote · DTI DuyvesTI",
    title: "DuyNote v1.2.2 — Habla. Apunta. DuyNote hace el resto.",
    description:
      "Notas locales en Markdown, grabación con pantalla bloqueada y enriquecimiento en vivo con tu propia IA (Gemini, Groq, OpenRouter u Ollama). $0 en mensualidades.",
    images: [
      {
        url: "/duynote-icon.png",
        width: 512,
        height: 512,
        alt: "Ícono oficial de DuyNote por DTI DuyvesTI",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "DuyNote — Notas con Voz, Markdown e IA sin suscripciones | DTI DuyvesTI",
    description:
      "Graba con pantalla bloqueada, transforma tu voz con 4 plantillas inteligentes y conserva el 100% de tus notas en tu dispositivo.",
    images: ["/duynote-icon.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={inter.variable}>
      <body className="min-h-screen flex flex-col antialiased">{children}</body>
    </html>
  );
}
