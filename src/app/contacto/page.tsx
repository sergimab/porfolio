import type { Metadata } from "next";
import PaginaHome from "@/components/home/PaginaHome";

/* El contacto, con dirección propia. */
export const metadata: Metadata = {
  title: "Contacto",
  description: "Escríbeme. Sergio Martín Barahona, diseñador gráfico.",
  alternates: { canonical: "/contacto" },
  openGraph: {
    type: "website",
    locale: "es_ES",
    siteName: "Sergio Martín Barahona",
    images: ["/opengraph-image"],
    title: "Contacto · Sergio Martín Barahona",
    description: "Escríbeme. Sergio Martín Barahona, diseñador gráfico.",
    url: "/contacto",
  },
  twitter: {
    card: "summary_large_image",
    title: "Contacto · Sergio Martín Barahona",
    description: "Escríbeme. Sergio Martín Barahona, diseñador gráfico.",
  },
};

export default function PaginaContacto() {
  return <PaginaHome panelInicial="contacto" />;
}
