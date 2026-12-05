"use client";

import { useEffect, useRef, useState } from "react";
import "./MarcoHormigas.css";

// EL MARCO DE GUIONES, PERO SIGUIENDO LA FORMA DEL TEXTO.
//
// El hermano de MarcoHormigas. Aquel dibuja un rectángulo y vale para una caja
// normal; este es para la caja que tiene una foto FLOTANDO en la esquina de
// arriba a la izquierda, con el texto rodeándola. Ahí un rectángulo encierra
// también el hueco de la foto, y el hilo pasa por donde no hay nada.
//
// Lo que dibuja es la silueta de lo que SÍ es texto: el rectángulo con un
// mordisco rectangular en esa esquina.
//
// EL MORDISCO SE MIDE, no se escribe. El ancho de la foto es un porcentaje y su
// alto depende de su proporción, pero el alto de la caja depende de lo largo
// que sea el texto, que cambia con el idioma y con el tamaño de letra de quien
// mira. Cualquier número escrito a mano aquí estaría mal en cuanto cambiara una
// de esas tres cosas.
//
// Y cuando la foto deja de flotar —en estrecho se pone encima, a todo el
// ancho— no hay mordisco que valga: ahí vuelve a ser un rectángulo.
export default function MarcoRecortado({
  hueco,
}: {
  /** La pieza que abre el hueco. Normalmente la foto. */
  hueco: React.RefObject<HTMLElement | null>;
}) {
  const svg = useRef<SVGSVGElement>(null);
  const [camino, setCamino] = useState("");

  useEffect(() => {
    const el = svg.current;
    const caja = el?.parentElement;
    if (!el || !caja) return;

    const medir = () => {
      // CON `offsetWidth` Y NO CON `getBoundingClientRect`, y esto importa.
      //
      // En pantallas grandes el sitio se agranda con `zoom` (ver globals.css).
      // El rectángulo que devuelve el navegador viene YA agrandado, en píxeles
      // de pantalla, mientras que el dibujo de este SVG se mide en píxeles de
      // maquetación, que es lo que `offsetWidth` da. Mezclando los dos, el
      // camino salía un 12 % o un 50 % más grande que su caja y el hilo se iba
      // por fuera: justo a partir de 1600 px de ancho.
      const W = caja.offsetWidth;
      const H = caja.offsetHeight;
      if (!W || !H) return;

      // Medio píxel de margen: el hilo se pinta centrado en su trazo, así que
      // pegado al borde se vería a la mitad.
      const t = 0.5;
      const R = 16;
      const d = hueco.current;
      const flota = d ? getComputedStyle(d).float !== "none" : false;

      const rect = (() => {
        const x1 = W - t;
        const y1 = H - t;
        return (
          `M ${t + R} ${t} L ${x1 - R} ${t} A ${R} ${R} 0 0 1 ${x1} ${t + R}` +
          ` L ${x1} ${y1 - R} A ${R} ${R} 0 0 1 ${x1 - R} ${y1}` +
          ` L ${t + R} ${y1} A ${R} ${R} 0 0 1 ${t} ${y1 - R}` +
          ` L ${t} ${t + R} A ${R} ${R} 0 0 1 ${t + R} ${t} Z`
        );
      })();

      // Un rectángulo que empieza más abajo del borde de la caja, para cuando
      // la foto está ENCIMA del texto en vez de a su lado.
      const rectDesde = (y0: number) => {
        const x1 = W - t;
        const y1 = H - t;
        return (
          `M ${t + R} ${y0} L ${x1 - R} ${y0} A ${R} ${R} 0 0 1 ${x1} ${y0 + R}` +
          ` L ${x1} ${y1 - R} A ${R} ${R} 0 0 1 ${x1 - R} ${y1}` +
          ` L ${t + R} ${y1} A ${R} ${R} 0 0 1 ${t} ${y1 - R}` +
          ` L ${t} ${y0 + R} A ${R} ${R} 0 0 1 ${t + R} ${y0} Z`
        );
      };

      if (!d) {
        setCamino(rect);
        return;
      }

      // LA FOTO APILADA, que es lo que pasa en estrecho: deja de flotar y se
      // pone encima del texto a todo el ancho. Aquí no hay mordisco posible
      // —no queda texto a su lado al que morder—, pero un rectángulo entero
      // la metería dentro, que es justo lo que no puede pasar. Así que el
      // hilo arranca por debajo de ella, a mitad del aire que deja, y
      // envuelve solo la carta.
      if (!flota) {
        const estilo = getComputedStyle(d);
        const y0 = d.offsetTop + d.offsetHeight + parseFloat(estilo.marginBottom) / 2;
        setCamino(y0 > H - 3 * R ? rect : rectDesde(y0));
        return;
      }

      // El hueco llega hasta la mitad del aire que la foto deja a su derecha y
      // por debajo: así el hilo no va pegado a la foto ni pegado al texto, cae
      // por el medio.
      //
      // `offsetLeft` y `offsetTop` cuentan desde el antepasado colocado, que
      // aquí es la propia caja: es `position: relative` porque el marco se
      // apoya en ella. Y van en píxeles de maquetación, como el ancho.
      const estilo = getComputedStyle(d);
      const nx = d.offsetLeft + d.offsetWidth + parseFloat(estilo.marginRight) / 2;
      const ny = d.offsetTop + d.offsetHeight + parseFloat(estilo.marginBottom) / 2;

      // Si el mordisco se come la caja entera no queda silueta que dibujar.
      if (nx > W - 3 * R || ny > H - 3 * R) {
        setCamino(rect);
        return;
      }

      const x1 = W - t;
      const y1 = H - t;
      setCamino(
        // Se recorre en el sentido de las agujas del reloj desde la esquina de
        // arriba del mordisco. Las curvas salientes van con barrido 1 y la
        // ENTRANTE —el pico de dentro del mordisco— con 0, que es lo que la
        // hace cóncava.
        `M ${nx + R} ${t} L ${x1 - R} ${t} A ${R} ${R} 0 0 1 ${x1} ${t + R}` +
          ` L ${x1} ${y1 - R} A ${R} ${R} 0 0 1 ${x1 - R} ${y1}` +
          ` L ${t + R} ${y1} A ${R} ${R} 0 0 1 ${t} ${y1 - R}` +
          ` L ${t} ${ny + R} A ${R} ${R} 0 0 1 ${t + R} ${ny}` +
          ` L ${nx - R} ${ny} A ${R} ${R} 0 0 0 ${nx} ${ny - R}` +
          ` L ${nx} ${t + R} A ${R} ${R} 0 0 1 ${nx + R} ${t} Z`
      );
    };

    medir();

    // Se vuelve a medir cuando cambia de tamaño la caja o la foto. Con esto
    // basta: el texto reflotando, el cambio de idioma y el de tamaño de letra
    // acaban todos cambiando el alto de la caja.
    const ro = new ResizeObserver(medir);
    ro.observe(caja);
    if (hueco.current) ro.observe(hueco.current);
    return () => ro.disconnect();
  }, [hueco]);

  return (
    <svg className="marco-hormigas" ref={svg} aria-hidden="true" focusable="false">
      <path d={camino} />
    </svg>
  );
}
