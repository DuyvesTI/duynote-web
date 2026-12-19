import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { ThemeProvider } from "@/components/ThemeProvider";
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
  title: "DuyNote — Reuniones, Transcripción y Notas Inteligentes con IA | DTI DuyvesTI",
  description:
    "Plataforma web de grabación, transcripción de alta precisión y generación en vivo de Notas Inteligentes para reuniones (Meet, Zoom, Teams) y clases. Empieza gratis con 60 minutos al mes.",
  keywords: [
    "DuyNote",
    "DTI DuyvesTI",
    "minutas de reuniones con IA",
    "transcripción de reuniones",
    "notas inteligentes",
    "Google Meet sin bots",
    "Zoom",
    "Teams",
    "markdown",
    "voz a texto",
  ],
  authors: [{ name: "DTI DuyvesTI", url: "https://duyvesti.vercel.app/" }],
  creator: "DTI DuyvesTI",
  publisher: "DTI DuyvesTI",
  icons: {
    icon: "/duynote-icon.png",
    apple: "/duynote-icon.png",
  },
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "DuyNote",
  },
  openGraph: {
    type: "website",
    locale: "es_CL",
    url: "https://duyvesti.vercel.app/duynote",
    siteName: "DuyNote · DTI DuyvesTI",
    title: "DuyNote Cloud — Habla. Apunta. DuyNote hace el resto.",
    description:
      "Captura audio de micrófono o reuniones online sin bots invasivos y obtén minutas, resúmenes y tareas clicables en segundos con IA en la nube.",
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
    title: "DuyNote — Reuniones, Transcripción y Notas Inteligentes con IA | DTI DuyvesTI",
    description:
      "Captura micrófono o reuniones de Meet, Zoom y Teams sin bots invasivos y genera minutas Markdown con tareas interactivas al instante.",
    images: ["/duynote-icon.png"],
  },
};

const THEME_INIT_SCRIPT = `(function(){try{var s=localStorage.getItem('duynote-theme');var m=(s==='light'||s==='dark')?s:'system';var d=m==='dark'||(m==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',d);document.documentElement.dataset.themeMode=m;document.documentElement.style.colorScheme=d?'dark':'light';}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={inter.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen flex flex-col antialiased">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
