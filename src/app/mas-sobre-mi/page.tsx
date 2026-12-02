import type { Metadata } from "next";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import BackToTop from "@/components/layout/BackToTop";
import SobreMi from "@/components/home/SobreMi";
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
};

export default function PaginaMasSobreMi() {
  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <Header />

      <main className="mas-sobre-mi">
        <SobreMi />
      </main>

      <div className="header-wrap">
        <Footer />
      </div>

      <BackToTop />
    </div>
  );
}
