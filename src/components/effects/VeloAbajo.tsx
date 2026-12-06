"use client";

import { useEffect, useRef } from "react";
import { apuntarAlVaiven } from "@/components/sobre-mi/vaiven";
import "./VeloAbajo.css";

// EL VELO DE ABAJO.
//
// Una franja de cristal esmerilado pegada al filo inferior de la ventana: lo
// que pasa por debajo se va desenfocando y perdiendo tinta en vez de cortarse
// de golpe contra el borde. Es el mismo recurso del menú del teléfono, pero a
// lo ancho de la página entera, y vale para lo mismo: decir «esto sigue» sin
// escribirlo.
//
// SE VA AL LLEGAR AL FINAL. Mientras queda página por bajar el velo está; en
// cuanto se toca el fondo se apaga, porque ahí ya no hay nada que se esconda
// detrás y lo único que haría es emborronar el último renglón. En una página
// corta, que cabe entera, no llega a verse nunca.
//
// Va en el latido compartido y no con su propio oyente de scroll: mide el
// cuerpo de la página, que es lo que dice cuánto queda por debajo. Ver
// vaiven.ts.
export default function VeloAbajo() {
  const velo = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = velo.current;
    if (!el) return;

    let visible: boolean | null = null;

    return apuntarAlVaiven(document.body, (r, alto) => {
      // Lo que queda de página por debajo del filo de la ventana. Los ocho
      // píxeles de margen son para que el velo no parpadee en el último
      // píxel del recorrido ni con los rebotes del móvil.
      const queda = r.bottom - alto > 8;
      if (queda === visible) return;
      visible = queda;
      el.dataset.visible = queda ? "si" : "no";
    });
  }, []);

  return <div className="velo-abajo" ref={velo} data-visible="no" aria-hidden="true" />;
}
