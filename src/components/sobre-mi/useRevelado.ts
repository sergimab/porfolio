"use client";

import { useEffect } from "react";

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
      // El margen de abajo hace que la pieza arranque un poco ANTES de asomar
      // del todo: así termina de entrar justo cuando se la está mirando, en vez
      // de empezar cuando ya lleva medio cuerpo dentro.
      { rootMargin: "0px 0px -12% 0px", threshold: 0.05 }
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

    let raf = 0;
    let pendiente = false;

    const pintar = () => {
      pendiente = false;
      const alto = window.innerHeight;
      for (const p of piezas) {
        const r = p.getBoundingClientRect();
        // −0.5 abajo del todo, +0.5 arriba del todo. Centrado en cero para que
        // la pieza esté en su sitio justo cuando se la está mirando.
        const avance = 0.5 - (r.top + r.height / 2) / alto;
        const fuerza = Number(p.dataset.paralaje) || 0;
        p.style.setProperty("--sm-desliz", `${(avance * fuerza).toFixed(1)}px`);
      }
    };

    const alMover = () => {
      if (pendiente) return;
      pendiente = true;
      raf = requestAnimationFrame(pintar);
    };

    pintar();
    window.addEventListener("scroll", alMover, { passive: true });
    window.addEventListener("resize", alMover);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", alMover);
      window.removeEventListener("resize", alMover);
    };
  }, [ref]);
}
