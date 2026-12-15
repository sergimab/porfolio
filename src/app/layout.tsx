import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import HoverTrail from "@/components/effects/HoverTrail";
import PixelBlastBackground from "@/components/effects/PixelBlastBackground";
import FiltroRecorte from "@/components/shared/FiltroRecorte";
import ScrollSuave from "@/components/effects/ScrollSuave";
import VeloAbajo from "@/components/effects/VeloAbajo";
import { EFFECTS } from "@/config/effects";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// LA DIRECCIÓN DEL SITIO, en un solo sitio y configurable.
//
// Hace falta para una cosa concreta: la imagen que se enseña al pegar el enlace
// en WhatsApp, LinkedIn o Twitter tiene que ir con dirección ABSOLUTA. Es lo
// único de todo el proyecto que necesita saber dónde está publicada la web.
//
// Por eso no va escrita a fuego. El orden es: lo que diga la variable de entorno
// NEXT_PUBLIC_SITIO —que es donde se pone el dominio propio cuando se compre—,
// y si no la hay, la dirección que Vercel da a cada despliegue. Así funciona
// ahora en vercel.app y seguirá funcionando con el dominio sin tocar código.
const SITIO =
  process.env.NEXT_PUBLIC_SITIO ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3005");

const TITULO = "Sergio Martín Barahona · Diseñador gráfico";
const DESCRIPCION =
  "Portfolio de Sergio Martín Barahona, diseñador gráfico. Branding, motion graphics, UI/UX, 3D, editorial y fotografía.";

export const metadata: Metadata = {
  metadataBase: new URL(SITIO),
  // Con plantilla: la home queda en el nombre a secas y cada proyecto puede
  // poner el suyo delante sin repetirlo.
  title: { default: TITULO, template: "%s · Sergio Martín Barahona" },
  description: DESCRIPCION,
  authors: [{ name: "Sergio Martín Barahona" }],
  creator: "Sergio Martín Barahona",
  keywords: [
    "diseño gráfico", "portfolio", "branding", "motion graphics",
    "UI/UX", "3D", "editorial", "Sergiosamente",
  ],
  openGraph: {
    type: "website",
    locale: "es_ES",
    siteName: "Sergio Martín Barahona",
    title: TITULO,
    description: DESCRIPCION,
    url: "/",
  },
  twitter: { card: "summary_large_image", title: TITULO, description: DESCRIPCION },
  // Que Google pueda indexarlo y enseñar la miniatura grande.
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // EL OSCURO ES EL TEMA DE CASA, y se escribe aquí, en el HTML que llega del
    // servidor, no al montar. Puesto desde JavaScript se vería primero la página
    // en claro y al instante en oscuro: un fogonazo blanco en cada carga.
    //
    // El claro sigue estando, pero solo si alguien lo pide con el interruptor:
    // entonces se guarda y el Header lo aplica al montar.
    <html lang="es" data-theme="dark" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Kapakana&family=Cormorant+Garamond:ital,wght@1,400&display=swap" rel="stylesheet" />
      </head>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <ScrollSuave />
        <PixelBlastBackground />
        <FiltroRecorte />
        {EFFECTS.hover === "beam" && <HoverTrail />}
        {/* EL VELO VA DENTRO Y NO FUERA. La página entera vive en esta caja,
            que con su `zIndex` monta una capa aparte: desde fuera, un velo
            con el número que sea le pasa por encima a TODO lo de dentro, y
            los botones flotantes —el de subir arriba y el menú— quedaban
            emborronados debajo. Metido aquí juega en la misma liga que
            ellos, así que vela la página y ellos siguen por encima. */}
        <div style={{ position: "relative", zIndex: 1 }}>
          {children}
          <VeloAbajo />
        </div>
      </body>
    </html>
  );
}
