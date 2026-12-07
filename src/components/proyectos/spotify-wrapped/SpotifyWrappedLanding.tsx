import fs from "node:fs";
import path from "node:path";
import BackCapsule from "@/components/shared/BackCapsule";
import ProjectHeroTitle from "@/components/shared/ProjectHeroTitle";
import LangText from "@/components/shared/LangText";
import ToolIcons from "@/components/shared/ToolIcons";
import Recomendados from "@/components/shared/Recomendados";
import Pieza from "./Pieza";
import "./Spotify.css";

// El azul de Motion Graphics, el mismo que su cápsula en la home.
const HUE = 217;
const TINTE = "#286DDC";

const CARPETA = "/proyectos/spotify-wrapped";

// LAS SEIS PIEZAS, EN EL ORDEN EN QUE SE VEN. El archivo se llama por su
// número de SITIO en la serie y no por el de su render, así que reordenar es
// renombrar los mp4 y nada más: aquí no hay ninguna lista de orden que
// pudiera quedarse desfasada respecto a los archivos. El cartel —el primer
// fotograma del propio vídeo— va al lado con el mismo nombre en .webp: es lo
// que se ve mientras el vídeo llega y lo que queda para quien pide menos
// movimiento.
//
// El nombre que llevan no se enseña: es lo que lee quien no ve la pieza.
const PIEZAS = [
  { archivo: "pieza-1", es: "Portada animada del resumen del año", en: "Animated cover of the yearly wrap-up" },
  { archivo: "pieza-2", es: "Los minutos escuchados, contados en pantalla", en: "Minutes listened, counted on screen" },
  { archivo: "pieza-3", es: "Ondas concéntricas abriéndose sobre un degradado coral", en: "Concentric ripples opening over a coral gradient" },
  { archivo: "pieza-4", es: "Un halo morado con el pulso verde en el centro", en: "A purple halo with a green pulse at its core" },
  { archivo: "pieza-5", es: "Los artistas más escuchados", en: "Most played artists" },
  { archivo: "pieza-6", es: "El cierre del resumen, en manchas de color", en: "The closing card, in drifting colour" },
];

// Mientras un archivo no esté en su sitio no se pinta un vídeo que no existe:
// se deja el hueco diciendo qué falta. Es el mismo apaño que usan Mareas y
// Elysium, y sirve para lo mismo: poder montar la página antes de tener todo
// el material.
function siExiste(ruta: string): string | null {
  return fs.existsSync(path.join(process.cwd(), "public", ruta)) ? ruta : null;
}

export default function SpotifyWrappedLanding() {
  return (
    <main className="project-main">
      <div className="project-content-wrap" style={{ ["--hero-hue" as string]: HUE }}>
        <div
          className="hover-trail-target project-hero-box"
          data-trail-hue={String(HUE)}
          data-tint-color={TINTE}
        >
          <span className="project-back">
            <BackCapsule category="motion" />
          </span>

          <div className="project-meta">
            <div className="project-meta-row">
              <span className="project-meta-key"><LangText es="Tipo" en="Type" /></span>
              {/* «Proyecto experimental» y no un cliente: esto no es un
                  encargo de Spotify ni se ha hecho para ellos, y la ficha es
                  justo el sitio donde alguien da por hecho que sí. */}
              <span><LangText es="Proyecto experimental" en="Experimental project" /></span>
            </div>
            <div className="project-meta-row">
              <span className="project-meta-key"><LangText es="Piezas" en="Pieces" /></span>
              <span>{PIEZAS.length}</span>
            </div>
          </div>
        </div>

        <ProjectHeroTitle es="Spotify Wrapped 2026" en="Spotify Wrapped 2026" />

        <div className="project-introrow">
          <p className="project-intro">
            <LangText
              es="Mi versión de las animaciones del **Wrapped de 2026**, rehechas desde cero en **After Effects**. Es un ejercicio para desarmar una pieza que funciona y volver a montarla."
              en="My take on the **2026 Wrapped** animations, rebuilt from scratch in **After Effects**. It is an exercise in taking apart a piece that works and putting it back together."
            />
          </p>
          <ToolIcons tools={["After Effects", "Illustrator"]} />
        </div>

        {/* En rejilla y no apiladas, como se verían en el teléfono: son
            historias verticales, y una debajo de otra se leerían como seis
            trabajos en vez de como una serie. */}
        <div className="wrap-serie">
          {PIEZAS.map((p) => {
            const video = siExiste(`${CARPETA}/${p.archivo}.mp4`);
            const cartel = siExiste(`${CARPETA}/${p.archivo}.webp`) ?? undefined;
            return video ? (
              <Pieza key={p.archivo} src={video} poster={cartel} titulo={p.es} />
            ) : (
              <figure key={p.archivo} className="wrap-pieza es-vacia">
                <span className="wrap-falta">
                  <LangText es={`Falta ${p.archivo}.mp4`} en={`${p.archivo}.mp4 missing`} />
                </span>
              </figure>
            );
          })}
        </div>

        <Recomendados ids={["m1", "m2"]} />
      </div>
    </main>
  );
}
