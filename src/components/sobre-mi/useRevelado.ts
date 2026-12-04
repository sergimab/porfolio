"use client";

import { useEffect } from "react";
import { apuntarAlVaiven } from "./vaiven";

// QUE LAS COSAS APAREZCAN AL LLEGAR A ELLAS.
//
// Marca con `data-visible` todo lo que lleve `data-revelar` dentro del
// contenedor, en cuanto asoma por abajo. El CSS hace el resto: aquí no hay
// ninguna animación escrita, solo el interruptor.
//
// DOS DECISIONES QUE IMPORTAN:
//
//  · SOLO SE REVELA UNA VEZ. Cada elemento deja de vigilarse en cuanto aparece.
//    Que algo se desvanezca al subir y vuelva a aparecer al bajar convierte la
//    página en una máquina tragaperras y marea a quien solo quería releer un
//    párrafo.
//  · SI NO HAY OBSERVADOR, SE ENSEÑA TODO. Un navegador viejo o una herramienta
//    que no lo trae deben ver la página completa, no una página en blanco. Lo
//    que falla es el adorno, nunca el contenido.
export function useRevelado(ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const raiz = ref.current;
    if (!raiz) return;

    const piezas = Array.from(raiz.querySelectorAll<HTMLElement>("[data-revelar]"));

    const todoALaVista = () => piezas.forEach(p => p.setAttribute("data-visible", "si"));

    if (typeof IntersectionObserver === "undefined") {
      todoALaVista();
      return;
    }
    // Quien pide menos movimiento ve la página entera desde el principio.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      todoALaVista();
      return;
    }

    const obs = new IntersectionObserver(
      entradas => {
        for (const e of entradas) {
          if (!e.isIntersecting) continue;
          (e.target as HTMLElement).setAttribute("data-visible", "si");
          obs.unobserve(e.target);
        }
      },
      // EL MARGEN VA EN POSITIVO, y esto es lo que hace que la entrada no
      // llegue tarde. El aviso salta cuando la pieza todavía está un quinto de
      // pantalla POR DEBAJO del filo de abajo, no cuando ya ha entrado: como
      // la animación dura segundo y medio y mientras tanto la página sigue
      // bajando, avisando al entrar la pieza terminaba de aparecer cuando ya
      // iba por la mitad de la pantalla, y se veía aparecer algo que llevaba
      // rato a la vista.
      //
      // Y sin umbral: con el margen en positivo, el primer píxel que asoma por
      // la caja ampliada ya vale. Pedir además un 5 % del alto retrasaba a las
      // piezas altas justo lo que se acaba de ganar.
      { rootMargin: "0px 0px 20% 0px", threshold: 0 }
    );

    piezas.forEach(p => obs.observe(p));
    return () => obs.disconnect();
  }, [ref]);
}

// QUE LAS PIEZAS SE MUEVAN A DISTINTA VELOCIDAD AL BAJAR.
//
// Todo lo que lleve `data-paralaje` se desplaza un poco en vertical según dónde
// esté en la pantalla. El número del atributo es cuántos píxeles se mueve de
// punta a punta, y en negativo va al revés: unas suben más deprisa que la
// página y otras se quedan atrás, que es lo que hace que una rejilla ordenada
// parezca colocada a mano.
//
// Igual que el giro de las figuras, esto se escribe directo en el estilo y no
// en el estado de React: pasa en cada fotograma mientras se baja, y pedir un
// repintado de React sesenta veces por segundo para correr una tarjeta unos
// píxeles es gastarse el presupuesto de la página en lo que menos importa.
export function useParalaje(ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const raiz = ref.current;
    if (!raiz) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // También en el móvil. Lo tuvo apagado una temporada —con una columna el
    // movimiento solo descuadraba el ritmo de lectura—, pero desde que las
    // rejillas van de dos en dos allí también hay parejas que descolgar.

    const piezas = Array.from(raiz.querySelectorAll<HTMLElement>("[data-paralaje]"));
    if (!piezas.length) return;

    // Cada pieza se apunta al latido compartido con las figuras. Antes esto
    // tenía su propio oyente y además medía y escribía pieza por pieza, que
    // es lo que obligaba al navegador a rehacer la cuenta catorce veces por
    // fotograma. Ver vaiven.ts.
    const bajas = piezas.map(p => {
      const fuerza = Number(p.dataset.paralaje) || 0;
      return apuntarAlVaiven(p, (r, alto) => {
        // −0.5 abajo del todo, +0.5 arriba del todo. Centrado en cero para que
        // la pieza esté en su sitio justo cuando se la está mirando.
        //
        // Y ACOTADO A ESE TRAMO. Sin tope, una pieza que está cuatro
        // pantallas más abajo da un avance de −4 y se desplaza cientos de
        // píxeles: entra en pantalla desde donde no le toca y se coloca de
        // un salto, que es parte de los tirones que se veían al bajar. Fuera
        // de la pantalla el paralaje no tiene nada que contar, así que se
        // queda esperando en su extremo.
        const avance = Math.max(-0.5, Math.min(0.5, 0.5 - (r.top + r.height / 2) / alto));
        p.style.setProperty("--sm-desliz", `${(avance * fuerza).toFixed(1)}px`);
      });
    });

    return () => bajas.forEach(baja => baja());
  }, [ref]);
}
