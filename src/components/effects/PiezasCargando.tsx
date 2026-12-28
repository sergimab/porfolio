"use client";

import { useEffect } from "react";

/* QUIÉN APAGA EL ESQUELETO.
 *
 * Las reglas de globals.css le ponen una mancha que respira a toda imagen y
 * todo vídeo que no lleven la marca `data-listo`, para que mientras el archivo
 * viaja se vea que ahí hay algo en camino en vez de un hueco. Esto es lo único
 * que pone esa marca, y no hace nada más.
 *
 * AL REVÉS DE LO HABITUAL, A PROPÓSITO: el esqueleto está puesto de salida y se
 * quita al llegar, en vez de ponerse al empezar a cargar. Así ninguna pieza
 * puede quedarse sin él por un descuido, y el día que esto no corra lo peor que
 * pasa es que una mancha muy floja se quede debajo de una imagen; nunca que una
 * imagen se quede tapada.
 *
 * SE OYE EN CAPTURA porque ni `load` ni `loadeddata` suben por el árbol: el
 * único sitio desde el que se oyen todos es bajando desde el documento. Con un
 * solo oyente valen todas las piezas de la página, las que ya están y las que
 * React monte después, así que no hay nada que tocar en los cincuenta sitios
 * donde hay una imagen.
 *
 * Y `error` también apaga. Una pieza que no va a llegar nunca es mejor dejarla
 * en su hueco que tenerla respirando para siempre.
 *
 * El repaso del final es para las que ya habían terminado antes de que esto
 * montara —las que venían de la caché, que son casi todas al volver a una
 * página—: esas ya dieron su aviso y nadie lo oyó. Va DESPUÉS de poner los
 * oyentes para que ninguna se cuele por el hueco entre las dos cosas.
 */
export default function PiezasCargando() {
  useEffect(() => {
    const marca = (e: Event) => {
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === "IMG" || el.tagName === "VIDEO")) {
        el.dataset.listo = "";
      }
    };

    const sucesos = ["load", "error", "loadeddata"];
    for (const s of sucesos) document.addEventListener(s, marca, true);

    for (const img of document.querySelectorAll("img")) {
      if (img.complete) img.dataset.listo = "";
    }
    for (const video of document.querySelectorAll("video")) {
      // 2 es HAVE_CURRENT_DATA: hay un fotograma que enseñar, que es justo
      // cuando el vídeo deja de ser un hueco.
      if (video.readyState >= 2) video.dataset.listo = "";
    }

    return () => {
      for (const s of sucesos) document.removeEventListener(s, marca, true);
    };
  }, []);

  return null;
}
