"use client";

import Link from "next/link";
import DropcapTitle from "./DropcapTitle";
import MeshGradient from "./MeshGradient";
import Capitular from "./Capitular";
import { useLang } from "./useLang";
import { buscarProyecto, relacionados, rutaDe } from "./proyectos";
import { paletaLegible, degradadoLegible, paletaClara, degradadoClaro, CAPSULE_DRIFT_SIZE, drift } from "./organico";
import "./Recomendados.css";

// «Proyectos recomendados»: la misma sección en la home y al pie de cada página
// de proyecto.
//
// UN SOLO COMPONENTE PARA LOS DOS SITIOS. Antes eran dos cosas distintas —el
// abanico de tarjetas de la home y los banners de las páginas— y cada una se
// retocaba por su lado. Ahora es este, y lo único que cambia de un sitio a otro
// es la lista de proyectos que se le pasa.
//
// CÓMO SE REPARTEN. Hasta tres, las tarjetas se reparten el ancho de la página:
// el alto es fijo y el ancho, lo que toque. De cuatro en adelante pasan a medir
// lo mismo y la fila se desplaza de lado, porque repartir seis en el ancho de
// una página las dejaría en nada.
// La tarjeta de muestra del muestrario: la pieza de verdad, sin enlace y con
// contenido genérico. Va sin portada a propósito —así enseña de paso el hueco
// que se dibuja cuando un proyecto todavía no tiene foto— y con el tono de
// UI/UX, que es la categoría de la página donde se enseña.
const MUESTRA = {
  id: "muestra",
  // La muestra no enlaza a ningún sitio —se pinta como un <span>—, pero lleva
  // categoría y nombre para tener la misma forma que un proyecto de verdad.
  categoria: "",
  slug: "",
  title: "Nombre del proyecto",
  titleEn: "Project name",
  cover: "",
  hue: 175,
  claro: false,
};

// Una fila de muestra de n tarjetas. Los tonos van rotando por las siete
// categorías para que se vea que el filo y la banda son los de cada una.
function filaDeMuestra(n: number) {
  const TONOS = [175, 217, 330, 262, 142, 32, 1];
  return Array.from({ length: n }, (_, i) => ({
    ...MUESTRA,
    id: `muestra-${i}`,
    hue: TONOS[i % TONOS.length],
    claro: TONOS[i % TONOS.length] === 32,
  }));
}

export default function Recomendados({
  de,
  ids,
  titulo = { es: "Proyectos recomendados", en: "Featured projects" },
  className,
  muestra,
}: {
  /**
   * El proyecto desde el que se recomienda. La lista se arma sola por
   * cercanía —familia, categoría y el resto—, que es lo que hace que ninguna
   * página se quede con una sola tarjeta ocupando el ancho entero. Ver
   * `relacionados` en proyectos.ts.
   */
  de?: string;
  /** La lista escrita a mano, para cuando no se recomienda desde un proyecto. */
  ids?: string[];
  titulo?: { es: string; en: string };
  className?: string;
  /** Cuántas tarjetas genéricas y sin enlace, para el muestrario del sistema. */
  muestra?: number;
}) {
  const lang = useLang();
  const lista = de ? relacionados(de) : (ids ?? []);
  // Un id que no existe se cae de la lista en vez de tirar la página abajo.
  const proyectos = muestra
    ? filaDeMuestra(muestra)
    : lista.map(buscarProyecto).filter((p): p is NonNullable<typeof p> => p !== null);
  if (!proyectos.length) return null;

  const enFila = proyectos.length <= 3;

  return (
    <section className={`rec${className ? ` ${className}` : ""}`}>
      <h2 className="rec-titulo">
        <DropcapTitle es={titulo.es} en={titulo.en} />
      </h2>

      <div
        className={enFila ? "rec-fila" : "rec-tira"}
        style={enFila ? { gridTemplateColumns: `repeat(${proyectos.length}, 1fr)` } : undefined}
      >
        {proyectos.map(p => {
          const nombre = lang === "en" ? p.titleEn : p.title;
          // La banda va del color de su categoría, con la misma paleta legible
          // que las cápsulas de la home: el nombre en blanco encima da 5,1:1 en
          // cualquier punto del degradado.
          const pintura = p.claro ? degradadoClaro(p.hue) : degradadoLegible(p.hue);
          const colores = p.claro ? paletaClara(p.hue) : paletaLegible(p.hue);
          const tono = { ["--rec-hue" as string]: p.hue } as React.CSSProperties;
          // El contenido se arma una vez y se mete en un enlace o en una caja
          // muerta. Sin componente envoltorio: uno definido aquí dentro sería
          // un tipo nuevo en cada render y React desmontaría y volvería a
          // montar la tarjeta entera cada vez.
          const dentro = (
            <>
              <span className="rec-img">
                {p.cover ? (
                  // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
                  /* Sin alt: el nombre va escrito justo debajo, y repetirlo aquí
                     hace que un lector de pantalla lo diga dos veces. */
                  <img src={p.cover} alt="" loading="lazy" />
                ) : (
                  <span className="rec-sinfoto" aria-hidden="true">
                    <svg viewBox="0 0 200 160">
                      <rect x="45" y="40" width="110" height="80" rx="6" fill="none" stroke="currentColor" strokeWidth="2" />
                      <circle cx="72" cy="66" r="9" fill="none" stroke="currentColor" strokeWidth="2" />
                      <path d="M45 102 82 72l30 16 40-28" fill="none" stroke="currentColor" strokeWidth="2" />
                    </svg>
                  </span>
                )}
              </span>
              <span
                className="rec-nombre"
              >
                {/* EL VELO, EN SU PROPIA CAPA, y esto no es un envoltorio de más.
                    El color del nombre se hacía bajando la opacidad de toda la caja,
                    y la opacidad no distingue: se llevaba por delante también el
                    texto, que acababa de un blanco sucio. Separándolo, lo que se
                    atenúa es solo el color —el lienzo y el degradado de CSS que
                    queda debajo como red por si no hay WebGL— y el nombre va entero.
                    */}
                <span
                  className="rec-velo"
                  aria-hidden="true"
                  style={{ backgroundImage: pintura, backgroundSize: CAPSULE_DRIFT_SIZE, ...drift(p.id) }}
                >
                <MeshGradient
                  colores={colores}
                  selectorEscucha=".rec-card"
                  /* Quieta en reposo: puede haber seis a la vista y moverse
                     todas todo el rato es gastar fotogramas en algo que casi no
                     se nota. Al acercarse, se enciende. */
                  velocidadReposo={0}
                  velocidadHover={0.35}
                  suavizado={0.5}
                  escala={0.8}
                />
                </span>
                <span className="mesh-encima"><Capitular>{nombre}</Capitular></span>
              </span>
            </>
          );
          return muestra ? (
            <span key={p.id} className="rec-card" style={tono}>{dentro}</span>
          ) : (
            <Link key={p.id} href={rutaDe(p.categoria, p.slug)} className="rec-card" style={tono}>{dentro}</Link>
          );
        })}
      </div>
    </section>
  );
}
