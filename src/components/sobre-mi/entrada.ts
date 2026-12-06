"use client";

import { useEffect } from "react";
import { apuntarAlVaiven } from "./vaiven";

// LA ENTRADA DE LA PORTADA.
//
// La home abre como siempre —las cápsulas y las casillas arriba, y debajo
// «sergiosamente»— pero con la portada a medio montar: la foto no está
// todavía y el nombre espera un poco más abajo de su sitio. Al bajar, la
// foto sube hasta donde va y el nombre se coloca encima de ella, que es la
// portada de siempre.
//
// NADIE SE MUEVE DE SITIO EN LA MAQUETA. La foto sigue ocupando su hueco
// desde el principio aunque no se vea: lo que cambia es cómo se pinta, no
// cuánto mide. Escondiéndola de verdad, la página daría un salto al
// aparecer ella.
//
// Y UNA FLECHA mientras tanto, para decir que hay más abajo. Se va con la
// foto: en cuanto esta sube, ya ha dicho lo suyo.
//
// Va en el latido compartido, así que aquí dentro SOLO SE ESCRIBE: lo único
// que se calcula es cuánto se ha bajado, y el reparto de quién se mueve
// cuánto está en el CSS. Lo que hay que medir —en qué píxel de la página
// empieza la portada— se mide aparte y se guarda, porque solo cambia al
// cambiar la ventana. Ver vaiven.ts.

/** Lo que dura la entrada, en pantallas. Poco más de media: es un gesto de
 *  bienvenida, no un tramo que haya que recorrer. */
const RECORRIDO = 0.55;

export function useEntrada(portada: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const sec = portada.current;
    // La caja de fuera es la que lleva la marca y el número: la flecha vive
    // ahí, fuera de la sección, y desde dentro no podría leerlos.
    const caja = sec?.parentElement;
    if (!sec || !caja) return;

    // Quien pide menos movimiento se encuentra la portada montada desde el
    // principio. La entrada es movimiento y nada más: no cuenta nada que no
    // esté ya en lo que hay debajo.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    caja.dataset.entrada = "si";

    /** Dónde empieza la portada en la página entera. */
    let suPagina = 0;
    const remedir = () => {
      suPagina = sec.getBoundingClientRect().top + window.scrollY;
    };
    remedir();
    window.addEventListener("resize", remedir);

    // Y SE VUELVE A MEDIR CUANDO LA PÁGINA CAMBIA DE ALTO. Encima de la
    // portada hay fotos y tableros que llegan cuando llegan, y cada uno que
    // aparece la empuja hacia abajo: con la medida de la carga, la entrada
    // se daba por terminada a media pantalla de scroll. La medida no
    // depende de por dónde se vaya —suma el scroll al rectángulo—, así que
    // se puede rehacer en cualquier momento.
    const ro = new ResizeObserver(remedir);
    ro.observe(document.body);

    const baja = apuntarAlVaiven(sec, (r, alto) => {
      // Cuánto se ha bajado, sacado del propio rectángulo: la portada sube
      // tanto como baja la página, así que la resta con su sitio en la
      // página dice el scroll sin tener que preguntarlo justo después de
      // haber escrito estilos.
      const bajado = suPagina - r.top;
      const p = Math.min(1, Math.max(0, bajado / (alto * RECORRIDO)));
      caja.style.setProperty("--ent", String(p));
    });

    return () => {
      window.removeEventListener("resize", remedir);
      ro.disconnect();
      baja();
      delete caja.dataset.entrada;
      caja.style.removeProperty("--ent");
    };
  }, [portada]);
}
