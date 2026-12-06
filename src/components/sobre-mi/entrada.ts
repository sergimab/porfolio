"use client";

import { useEffect } from "react";
import { apuntarAlVaiven } from "./vaiven";

// LA ENTRADA DE LA PORTADA.
//
// Lo primero que se ve al llegar es el nombre y nada más: «sergiosamente»
// entero, centrado en la pantalla y a plena tinta, como la cubierta de un
// libro antes de abrirlo. Al bajar, la foto sube desde abajo y el nombre se
// va a su sitio de siempre —arriba, grande y en tinta floja, con la foto
// pisándolo—, que es la portada que había hasta ahora.
//
// DOS COSAS QUE PARECEN UNA. La portada arranca una pantalla más abajo (ese
// hueco lo pone el CSS en cuanto esto se enciende), y mientras se baja esa
// pantalla el nombre viaja desde el centro hasta su sitio y la foto, las
// figuras y el saludo suben y se encienden detrás de él.
//
// EL NOMBRE, ENTERO Y SIN CORTARSE. En su sitio definitivo es más ancho que
// la pantalla a propósito —lo que se busca allí es la mancha de letra—, pero
// de cubierta hay que poder leerlo, así que durante la entrada se encoge lo
// justo para caber con un dedo de margen y crece hasta su tamaño de siempre.
// Eso se mide y no se escribe: depende de la letra, del idioma y del ancho
// de quien mire.
//
// Va en el latido compartido, así que aquí dentro SOLO SE ESCRIBE. Lo que
// hace falta medir —dónde cae el nombre dentro de la portada, cuánto mide y
// en qué píxel de la página empieza— se mide aparte y se guarda, porque solo
// cambia al cambiar la ventana. Ver vaiven.ts.
export function useEntrada(
  portada: React.RefObject<HTMLElement | null>,
  nombre: React.RefObject<HTMLElement | null>
) {
  useEffect(() => {
    const sec = portada.current;
    const nom = nombre.current;
    if (!sec || !nom) return;

    // Quien pide menos movimiento se encuentra la portada montada desde el
    // principio. La entrada es movimiento y nada más: no cuenta nada que no
    // esté ya en lo que viene detrás.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    sec.dataset.entrada = "si";

    // EL HUECO SE LO ABRE LA PÁGINA ENTERA Y NO SOLO LA PORTADA. Bajando
    // únicamente la portada, el primer vistazo seguía teniendo encima el
    // tablero de categorías y las casillas de la home, y el nombre les caía
    // justo encima. Empujando el contenido principal, el primer vistazo es
    // la cabecera y el nombre, y todo lo demás —tablero incluido— llega al
    // bajar, que es lo que se pedía.
    const cuerpo = sec.closest<HTMLElement>(".main-content");
    if (cuerpo) cuerpo.dataset.entrada = "si";

    /** Dónde empieza la portada en la página entera. */
    let suPagina = 0;
    /** Dónde cae el centro del nombre en la página entera, y cuánto mide. */
    let centroEnPagina = 0;
    let altoNombre = 0;
    /** Cuánto hay que encogerlo para que quepa entero de cubierta. */
    let escalaCubierta = 1;

    const remedir = () => {
      // Sin la transformación puesta, que es justo lo que se está midiendo:
      // dónde caería el nombre si nadie lo hubiera movido.
      nom.style.transform = "";
      const rn = nom.getBoundingClientRect();
      const rs = sec.getBoundingClientRect();
      suPagina = rs.top + window.scrollY;
      altoNombre = rn.height;
      centroEnPagina = rn.top + window.scrollY + altoNombre / 2;

      // Lo que puede ocupar de ancho dejando aire a los dos lados. Si ya
      // cabe no se toca: encogerlo sin necesidad es empequeñecer la cubierta
      // por nada.
      const libre = document.documentElement.clientWidth - 48;
      escalaCubierta = rn.width > libre ? libre / rn.width : 1;

      // Y SE VUELVE A PINTAR CON LA MEDIDA NUEVA. Medir borra la
      // transformación, y sin esto el nombre se quedaba en su sitio de la
      // portada —sin entrada ninguna— hasta que alguien tocara la rueda:
      // justo en la carga, que es cuando se ve la cubierta.
      pintar(sec.getBoundingClientRect(), window.innerHeight);
    };
    const pintar = (r: DOMRect, alto: number) => {
      // Cuánto se ha bajado, sacado del propio rectángulo: la portada sube
      // tanto como baja la página, así que la resta con su sitio en la
      // página dice el scroll sin tener que preguntarlo.
      const bajado = suPagina - r.top;

      // La entrada dura una pantalla, que es lo que mide el hueco de arriba.
      const p = Math.min(1, Math.max(0, bajado / alto));
      const queda = 1 - p;

      // EL NOMBRE: de centrado en la pantalla a su sitio de la portada. El
      // salto se calcula contra dónde está AHORA su sitio, así que durante
      // la entrada el nombre se queda clavado en el centro mientras la
      // página corre por detrás.
      // Se cuenta de centro a centro y no de filo a filo: el encogido de la
      // cubierta se hace desde el medio de la pieza, así que su filo de
      // arriba no está donde dice el alto sin encoger, y cuadrarlo por ahí
      // dejaba el nombre alto.
      //
      // Y EL VIAJE SE MIDE CONTRA DONDE VA A ACABAR, no contra donde está en
      // este fotograma. Mezclando el centro de la pantalla con el sitio de
      // AHORA, el sitio de ahora se mueve él solo mientras la página baja y
      // el nombre salía dando un bandazo: se descolgaba media pantalla y
      // volvía a subir. Contra el sitio final, el recorrido es el que se ve:
      // del medio a su hueco, de una vez.
      const suCentro = centroEnPagina - bajado;
      const alFinal = centroEnPagina - alto;
      const destino = (alto / 2) * queda + alFinal * p;
      const escala = escalaCubierta + (1 - escalaCubierta) * p;
      nom.style.transform = `translate(-50%, ${destino - suCentro}px) scale(${escala})`;
      // Y de tinta entera a la tinta floja de siempre.
      nom.style.opacity = String(1 - (1 - 0.16) * p);

      // EL RESTO llega después, no a la vez: empieza cuando el nombre ya va
      // de camino y acaba antes que él, para que se lea en dos tiempos y no
      // como un bloque que sube.
      const resto = Math.min(1, Math.max(0, (p - 0.18) / 0.62));
      sec.style.setProperty("--ent-resto", String(resto));
    };

    remedir();
    window.addEventListener("resize", remedir);

    // Y SE VUELVE A MEDIR CUANDO LLEGA LA LETRA. La cursiva de la marca se
    // descarga, así que la primera medida se toma con la de repuesto puesta
    // y el nombre mide otra cosa: sin esto, la cubierta quedaba descentrada
    // hasta el primer cambio de tamaño de la ventana.
    document.fonts?.ready.then(remedir).catch(() => {});
    const ro = new ResizeObserver(remedir);
    ro.observe(nom);

    const baja = apuntarAlVaiven(sec, pintar);

    return () => {
      window.removeEventListener("resize", remedir);
      ro.disconnect();
      baja();
      delete sec.dataset.entrada;
      if (cuerpo) delete cuerpo.dataset.entrada;
      nom.style.transform = "";
      nom.style.opacity = "";
      sec.style.removeProperty("--ent-resto");
    };
  }, [portada, nombre]);
}
