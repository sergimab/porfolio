"use client";

import { useEffect, useRef } from "react";
import { apuntarAlVaiven } from "@/components/sobre-mi/vaiven";
import "./CartaPase.css";

// LA CARTA, PASADA COMO DIAPOSITIVAS.
//
// Antes era una tirada de texto larguísima, y el problema no era lo que
// contaba sino la forma: un muro de párrafos donde no hay dónde parar. Esto
// lo cuenta de otra manera. Cada apartado ocupa la pantalla ÉL SOLO, y la
// rueda del ratón, en vez de arrastrar el texto, cambia de apartado. Al
// llegar al último se suelta y la página sigue bajando como siempre, que es
// cuando aparece el bolso.
//
// CÓMO ESTÁ HECHO, que es lo que no se ve:
//
// Hay una pista alta —tantas pantallas como apartados— y dentro de ella una
// escena CLAVADA que mide una pantalla. Mientras se baja por la pista, la
// escena se queda quieta y lo único que cambia es qué tarjeta se ve. Así el
// scroll sigue siendo el scroll de verdad del navegador: la barra es la de
// siempre, el teclado funciona, el dedo del móvil responde con su inercia y
// nadie ha secuestrado la rueda. Con un `preventDefault` sobre la rueda —la
// otra manera de hacer esto— se gana control y se pierde todo eso.
//
// EL REPARTO ES POR ALTURA RECORRIDA, no por «un gesto, una tarjeta»: cuánto
// se ha bajado de la pista dice qué tarjeta toca. Un ratón de rueda dura y un
// trackpad no mueven lo mismo por gesto, y contando gestos cada uno habría
// visto un pase distinto.
export type Tarjeta = {
  id: string;
  contenido: React.ReactNode;
};

export default function CartaPase({ tarjetas }: { tarjetas: Tarjeta[] }) {
  const pista = useRef<HTMLDivElement>(null);
  const escena = useRef<HTMLDivElement>(null);
  const total = tarjetas.length;

  useEffect(() => {
    const p = pista.current;
    const e = escena.current;
    if (!p || !e) return;

    // Quien pide menos movimiento se queda con la carta entera a la vista,
    // una cosa debajo de otra. El pase es movimiento por definición, y
    // apagarle la transición no lo arregla: lo que molesta es que la página
    // se quede quieta mientras la rueda gira.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    p.dataset.pase = "si";

    // La tarjeta que se ve ahora. Se guarda aquí y no en el estado de React
    // porque esto corre en cada fotograma de scroll: un estado obligaría a
    // rehacer el componente entero para cambiar una clase.
    let ahora = -1;

    return apuntarAlVaiven(p, (r, alto) => {
      // Lo que la pista puede recorrer con la escena clavada. La escena mide
      // casi una pantalla, así que el recorrido es lo que sobra.
      const recorrido = r.height - alto;
      if (recorrido <= 0) return;

      // De 0 a 1, cuánto se ha bajado de la pista.
      const avance = Math.min(1, Math.max(0, -r.top / recorrido));

      // Y de ahí, qué tarjeta toca. El `min` es para el último píxel, donde
      // el avance vale exactamente 1 y la cuenta se saldría por arriba.
      const toca = Math.min(total - 1, Math.floor(avance * total));
      if (toca === ahora) return;
      ahora = toca;

      // Solo escribir, que es la regla del latido compartido. Ver vaiven.ts.
      e.dataset.tarjeta = String(toca);
      // Y si es la última, que la flecha se apague: ya no hay más que pasar.
      e.dataset.ultima = toca === total - 1 ? "si" : "";
    });
  }, [total]);

  return (
    <div
      className="cp-pista"
      ref={pista}
      // Tantas pantallas de recorrido como tarjetas. Va en una variable del
      // CSS y no en un alto escrito aquí para que el alto de la pantalla lo
      // siga mandando la hoja de estilos, que es donde están las unidades
      // que saben de la barra del móvil.
      style={{ "--cp-tarjetas": total } as React.CSSProperties}
    >
      <div className="cp-escena" ref={escena} data-tarjeta="0">
        {/* LAS TARJETAS, TODAS PUESTAS Y UNA SOLA A LA VISTA. Van las seis
            en el HTML, apiladas en el mismo sitio, y lo que cambia es cuál
            se ve. Puestas y quitadas según toca, cada cambio de tarjeta
            sería un trozo de página nuevo a mitad de scroll, y además un
            lector de pantalla solo encontraría la que estuviera puesta: la
            carta se leería a cachos. Así está entera. */}
        {tarjetas.map((t, i) => (
          <article className="cp-tarjeta" key={t.id} data-indice={i}>
            <div className="cp-tarjeta-dentro">{t.contenido}</div>
          </article>
        ))}

        {/* LA SEÑAL DE QUE HAY MÁS. Sin nada, el pase es una página que
            no baja: se ve que algo cambia, pero no que quede más ni que
            luego se pueda seguir. Antes aquí había un contador con el
            nombre de cada apartado y era demasiado: una fila de rótulos
            compitiendo con el texto de la tarjeta. Esto es solo una flecha
            que baja despacio, y se apaga en la última, que es cuando ya no
            hay más que pasar.
            Es un adorno y no un botón: moverse por aquí es bajar. */}
        <div className="cp-sigue" aria-hidden="true">
          <svg viewBox="0 0 24 24" focusable="false">
            <path
              d="M12 4 L12 19 M5.5 12.5 L12 19.5 L18.5 12.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>
    </div>
  );
}
