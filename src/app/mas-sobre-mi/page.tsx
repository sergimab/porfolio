import type { Metadata } from "next";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import MenuSitio from "@/components/layout/MenuSitio";
import SobreMi from "@/components/home/SobreMi";
import BackCapsule from "@/components/shared/BackCapsule";
import "../page.css";
import "@/components/home/SkillDrop.css";
import "./pagina.css";

// LA CARTA LARGA.
//
// La portada de «Sobre mí» cuenta en cuatro líneas quién soy y deja aquí la
// versión entera, para quien quiera leerla. Son dos públicos distintos: el que
// entra a mirar y el que ya se ha quedado.
//
// El contenido es el mismo componente de siempre —la foto con las figuras que
// se turnan y la carta—, sin tocar. Lo único que pone esta página es el marco:
// cabecera, pie y un camino de vuelta.
export const metadata: Metadata = {
  title: "Más sobre mí",
  description:
    "Quién soy, de dónde vengo y cómo trabajo. Sergio Martín Barahona, diseñador gráfico.",
  alternates: { canonical: "/mas-sobre-mi" },
  openGraph: {
    type: "website",
    locale: "es_ES",
    siteName: "Sergio Martín Barahona",
    images: ["/opengraph-image"],
    title: "Sobre mí, largo · Sergio Martín Barahona",
    description:
      "Quién soy, de dónde vengo y cómo trabajo. Sergio Martín Barahona, diseñador gráfico.",
    url: "/mas-sobre-mi",
  },
  twitter: {
    card: "summary_large_image",
    title: "Sobre mí, largo · Sergio Martín Barahona",
    description:
      "Quién soy, de dónde vengo y cómo trabajo. Sergio Martín Barahona, diseñador gráfico.",
  },
};

export default function PaginaMasSobreMi() {
  return (
    <div
      style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}
    >
      <Header />

      <main className="mas-sobre-mi">
        {/* El camino de vuelta, como en cualquier página de proyecto. Dice
            «Volver» y no el nombre de una categoría porque esta página no
            cuelga de ninguna, y va en tinta por lo mismo: pintarla de un color
            prometería una sección a la que la flecha no lleva.

            Y sin `hover-trail-target`, que es lo que en las páginas de
            proyecto tiñe el fondo animado del color de la categoría. Aquí no
            hay color de categoría que llevarle, así que el fondo se queda
            como está en el resto del sitio. */}
        <span className="project-back">
          <BackCapsule category="uiux" href="/" rotulo="Volver" neutra />
        </span>

        <SobreMi />
      </main>

      <div className="header-wrap">
        <Footer />
      </div>

      <MenuSitio />
    </div>
  );
}
