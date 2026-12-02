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
