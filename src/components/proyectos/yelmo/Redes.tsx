import RotuloSeccion from "@/components/shared/RotuloSeccion";
import LangText from "@/components/shared/LangText";
import "./Redes.css";

// Las publicaciones para redes: primero la plantilla y luego tres estrenos
// montados con ella.
//
// Van en dos filas y no en una de seis, porque no son lo mismo: la primera
// enseña CÓMO está hecha la pieza —la retícula, el degradado, el resultado— y
// la segunda, qué da de sí con películas distintas. Juntas se leerían como seis
// ejemplos sueltos y se perdería que las tres primeras son la misma pieza en
// tres estados.
const RUTA = "/proyectos/yelmo/branding/redes";

// La plantilla, de la retícula a la pieza puesta.
const PLANTILLA = [
  {
    archivo: "plantilla-1-reticula.webp",
    alt: "Retícula de la plantilla, con los huecos de la portada, el título y la fecha",
  },
  {
    archivo: "plantilla-2-color.webp",
    alt: "La plantilla con el degradado de la marca y los huecos todavía vacíos",
  },
  {
    archivo: "plantilla-3-aplicada.webp",
    alt: "La plantilla aplicada al estreno de Super Mario Bros",
  },
];

// Y lo que da de sí con tres estrenos de carteles muy distintos.
const EJEMPLOS = [
  { archivo: "post-avatar.webp", alt: "Publicación del estreno de Avatar" },
  { archivo: "post-avatar-2.webp", alt: "Publicación del estreno de Avatar, el sentido del agua" },
  { archivo: "post-john-wick.webp", alt: "Publicación del estreno de John Wick 4" },
];

export default function Redes() {
  return (
    <section className="ym-seccion">
      <RotuloSeccion es="Publicaciones para redes" en="Social posts" />

      <p className="ym-entradilla">
        <LangText
          es="Una plantilla para anunciar estrenos. La retícula fija dónde van la portada, el título y la fecha. El degradado cambia con cada película."
          en="A template for announcing premieres. The grid fixes where the poster, the title and the date go. The gradient changes with each film."
        />
      </p>

      <ul className="ym-redes">
        {PLANTILLA.map((p) => (
          <li key={p.archivo}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${RUTA}/${p.archivo}`} alt={p.alt} loading="lazy" decoding="async" />
          </li>
        ))}
      </ul>

      <ul className="ym-redes es-ejemplos">
        {EJEMPLOS.map((p) => (
          <li key={p.archivo}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${RUTA}/${p.archivo}`} alt={p.alt} loading="lazy" decoding="async" />
          </li>
        ))}
      </ul>
    </section>
  );
}
