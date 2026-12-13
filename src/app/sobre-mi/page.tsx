import type { Metadata } from "next";
import PaginaHome from "@/components/home/PaginaHome";

/* «Sobre mí», con dirección propia.
   No es otra página: es la portada abierta por este apartado. Lo que cambia
   aquí es lo que se puede enlazar y lo que lee un buscador. */
export const metadata: Metadata = {
  title: "Sobre mí",
  description:
    "Quién soy y cómo trabajo. Sergio Martín Barahona, diseñador gráfico.",
  alternates: { canonical: "/sobre-mi" },
  openGraph: {
    type: "website",
    locale: "es_ES",
    siteName: "Sergio Martín Barahona",
    images: ["/opengraph-image"],
    title: "Sobre mí · Sergio Martín Barahona",
    description:
      "Quién soy y cómo trabajo. Sergio Martín Barahona, diseñador gráfico.",
    url: "/sobre-mi",
  },
  twitter: {
    card: "summary_large_image",
    title: "Sobre mí · Sergio Martín Barahona",
    description:
      "Quién soy y cómo trabajo. Sergio Martín Barahona, diseñador gráfico.",
  },
};

export default function PaginaSobreMi() {
  return <PaginaHome panelInicial="about" />;
}
