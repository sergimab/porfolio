"use client";

import { useEffect, useRef, useState } from "react";
import DropcapTitle from "@/components/shared/DropcapTitle";
import "./EraSimbolos.css";

// LAS SIETE ERAS, UNA AL LADO DE OTRA.
//
// Arriba el símbolo de cada disco, flotando; debajo, la Gaga de esa era
// recortada dentro de una banda vertical. Las bandas se descubren de abajo
// arriba, una detrás de otra, cuando el apartado entra en pantalla.
//
// El orden es el de la discografía, el mismo que fija `simbolo.ts` en la web
// simulada: es el que hace que el rayo abra y Mayhem cierre, y cambiarlo
// cambiaría el relato, no solo la fila.
//
// EL ENCAJE DE CADA RETRATO, A MANO. La banda es la misma para las siete y
// las fotos no: unas vienen de medio cuerpo y otras de un plano corto, y un
// recorte centrado deja a unas pequeñas y a otras con la cara fuera. Son dos
// números por era, y solo donde hacen falta:
//   · `x`: qué parte de la foto se ve, de 0 (el borde izquierdo) a 100. Bajarlo
//     corre la imagen hacia la derecha dentro de la banda.
//   · `zoom`: cuánto se acerca, apoyando siempre en el borde de abajo.
const ERAS = [
  { slug: "the-fame", nombre: "The Fame", zoom: 1.3 },
  { slug: "the-fame-monster", nombre: "The Fame Monster" },
  { slug: "born-this-way", nombre: "Born This Way", x: 22 },
  { slug: "artpop", nombre: "ARTPOP" },
  { slug: "joanne", nombre: "Joanne", x: 12 },
  { slug: "chromatica", nombre: "Chromatica" },
  { slug: "mayhem", nombre: "Mayhem" },
] as const satisfies readonly { slug: string; nombre: string; x?: number; zoom?: number }[];

// EL VAIVÉN DE CADA SÍMBOLO, SACADO DE SU SITIO EN LA FILA Y NO AL AZAR DE
// VERDAD. Un `Math.random()` daría números distintos en el servidor y en el
// navegador, y React protestaría por ello en cuanto comparase los dos
// dibujos. Con estas cuentas cada pieza tiene su propio ritmo —ninguna
// coincide con la de al lado— y el resultado es siempre el mismo.
function vaiven(i: number) {
  return {
    // Duraciones primas entre sí: así el conjunto no vuelve a cuadrar nunca y
    // no se ve el bucle.
    ["--eras-sube" as string]: `${(5.4 + i * 0.63).toFixed(2)}s`,
    ["--eras-mece" as string]: `${(7.1 + i * 0.47).toFixed(2)}s`,
    // Arranques negativos: todas empiezan ya a media animación, cada una por
    // un punto distinto. Sin esto los siete símbolos saldrían a la vez desde
    // el mismo sitio, que es justo lo contrario de lo que se busca.
    ["--eras-retraso" as string]: `${(-i * 1.37).toFixed(2)}s`,
    ["--eras-alto" as string]: `${(7 + ((i * 3) % 5)).toFixed(0)}px`,
    ["--eras-giro" as string]: `${(2.2 + ((i * 7) % 4) * 0.6).toFixed(1)}deg`,
  };
}

export default function EraSimbolos() {
  const caja = useRef<HTMLElement>(null);
  const [abierto, setAbierto] = useState(false);

  // Las bandas no se descubren al cargar, sino al llegar: el apartado está a
  // una pantalla de la cabecera y si se animara antes, quien baje se lo
  // encuentra ya puesto. Una vez descubierto se deja de mirar.
  useEffect(() => {
    const el = caja.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setAbierto(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setAbierto(true);
          io.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section className={`eras${abierto ? " es-abierto" : ""}`} ref={caja}>
      <h2 className="project-h2 eras-titulo">
        <DropcapTitle es="Cada era, un símbolo" en="Every era, a symbol" />
      </h2>

      <ul className="eras-fila">
        {ERAS.map((era, i) => (
          <li className="eras-col" key={era.slug} style={{ ...vaiven(i), ["--eras-turno" as string]: i }}>
            <span className="eras-simbolo">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/proyectos/elysium/era-simbolo-${era.slug}.webp`}
                alt={`Símbolo de la era ${era.nombre}, rehecho con el lenguaje de Elysium`}
                loading="lazy"
              />
            </span>

            <span className="eras-banda">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/proyectos/elysium/era-foto-${era.slug}.webp`}
                alt={`Lady Gaga en la era de ${era.nombre}`}
                loading="lazy"
                style={{
                  ["--eras-x" as string]: `${"x" in era ? era.x : 50}%`,
                  ["--eras-zoom" as string]: "zoom" in era ? era.zoom : 1,
                }}
              />
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
