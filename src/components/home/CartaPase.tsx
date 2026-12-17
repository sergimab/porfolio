"use client";

import { useEffect, useRef, useState } from "react";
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

// CUÁNDO NO HAY PASE Y LA CARTA SE LEE ENTERA, una cosa debajo de otra.
//
// Por un lado, quien pide menos movimiento. El pase es movimiento por
// definición, y apagarle la transición no lo arregla: lo que molesta es que
// la página se quede quieta mientras la rueda gira.
//
// Y POR OTRO, LA PANTALLA EN LA QUE NO CABE UNA TARJETA. El pase da una
// pantalla a cada apartado, y eso solo vale si la pantalla da para uno:
// debajo de los 620 puntos de alto —y en estrecho, que es donde la
// presentación se queda puesta arriba y se paga en cada apartado— el
// apartado más largo ya no entra, y lo que sobraba se cortaba por abajo
// empezando por las rayas del pase. Medido: en 667 cabe con un punto de
// margen y en 568 se salen ochenta. Ahí no es un pase recortado, es la
// carta de toda la vida, que se lee bajando.
const SIN_PASE =
  "(prefers-reduced-motion: reduce), (max-width: 900px) and (max-height: 620px)";

export default function CartaPase({
  tarjetas,
  cabecera,
  pie,
}: {
  tarjetas: Tarjeta[];
  /** Lo que se queda ARRIBA, encima de las tarjetas y sin pasar con ellas.
   *  En el teléfono la presentación va aquí: ver SobreMi.tsx. */
  cabecera?: React.ReactNode;
  /** Lo que se queda abajo, a la vista durante todo el pase. */
  pie?: React.ReactNode;
}) {
  const pista = useRef<HTMLDivElement>(null);
  const escena = useRef<HTMLDivElement>(null);
  const total = tarjetas.length;

  // SI HAY PASE O NO, PREGUNTADO Y NO SUPUESTO. Se mira aquí y no dentro del
  // montaje de ahí abajo porque la respuesta cambia sin recargar: basta con
  // girar el teléfono —en apaisado la pantalla se queda en nada de alto— o
  // con cambiar la preferencia de movimiento. Preguntándolo una sola vez, el
  // pase se quedaba puesto en una pantalla donde ya no cabe.
  const [hayPase, setHayPase] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(SIN_PASE);
    const mirar = () => setHayPase(!mq.matches);
    mirar();
    mq.addEventListener("change", mirar);
    return () => mq.removeEventListener("change", mirar);
  }, []);

  useEffect(() => {
    const p = pista.current;
    const e = escena.current;
    if (!p || !e || !hayPase) return;

    p.dataset.pase = "si";

    // La tarjeta que se ve ahora. Se guarda aquí y no en el estado de React
    // porque esto corre en cada fotograma de scroll: un estado obligaría a
    // rehacer el componente entero para cambiar una clase.
    let ahora = 0;

    // LAS TARJETAS Y SU ALTO. La caja mide lo que la que se ve —ver
    // `--cp-alto` en CartaPase.css—, así que hace falta saber cuánto pide
    // cada una.
    const marco = e.querySelector<HTMLElement>(".cp-marco");
    const fichas = [...e.querySelectorAll<HTMLElement>(".cp-tarjeta")];
    const altos = new Array<number>(fichas.length).fill(0);

    // Y EL ESTADO, PUESTO YA DESDE AQUÍ. Es lo que saca del flujo a las que
    // no tocan, y hasta que no estén fuera ninguna mide lo suyo: estiradas
    // en la casilla, las cinco medirían lo que la más larga.
    for (const [i, t] of fichas.entries()) {
      t.dataset.estado = i === 0 ? "ahora" : "porVenir";
    }

    const aplicarAlto = (i: number) => {
      if (marco && altos[i]) marco.style.setProperty("--cp-alto", `${altos[i]}px`);
    };

    // QUIÉN AVISA DE QUE UNA TARJETA HA CAMBIADO DE ALTO. Un `resize` no
    // vale: el alto cambia también al estrecharse la columna, al llegar la
    // letra y al cambiar de idioma, que no mueven la ventana. El observador
    // avisa de todos los casos y además dispara una vez al empezar, que es
    // la primera medida.
    const ojo = new ResizeObserver((entradas) => {
      for (const en of entradas) {
        const i = fichas.indexOf(en.target as HTMLElement);
        if (i >= 0) altos[i] = (en.target as HTMLElement).offsetHeight;
      }
      // El de la que se ve, que puede ser cualquiera si esto llega tarde.
      aplicarAlto(ahora);
    });
    for (const t of fichas) ojo.observe(t);

    // DÓNDE SE CLAVA LA ESCENA Y CUÁNTO MIDE. Las dos salen del CSS y solo
    // cambian si cambia el tamaño de la ventana, así que se miden aparte y
    // se guardan: dentro del latido no se puede medir nada (ver vaiven.ts).
    //
    // Y HACEN FALTA LAS DOS, que es lo que arreglaba el tirón del principio.
    // El avance se contaba desde que la pista llegaba al filo de arriba de
    // la pantalla, pero la escena no se clava ahí: se clava más abajo, bajo
    // la barra, y mide menos que una pantalla. Entre un sitio y otro había
    // un tramo en el que ya se estaba bajando y todavía no pasaba nada —el
    // «parece que se ha quedado pillada»—, y al final sobraba otro tanto.
    // Midiendo contra el recorrido de verdad, la primera tarjeta empieza a
    // relevarse en cuanto la escena se clava.
    let clavadaEn = 0;
    let altoEscena = 0;
    const remedir = () => {
      clavadaEn = parseFloat(getComputedStyle(e).top) || 0;
      altoEscena = e.offsetHeight;
    };
    remedir();
    window.addEventListener("resize", remedir);

    const baja = apuntarAlVaiven(p, (r) => {
      // Lo que la pista recorre con la escena clavada: su alto menos el de
      // la escena, que es lo que sobra por debajo.
      const recorrido = r.height - altoEscena;
      if (recorrido <= 0) return;

      // De 0 a 1, cuánto se ha bajado desde que la escena se clavó.
      const avance = Math.min(1, Math.max(0, (clavadaEn - r.top) / recorrido));

      // Y de ahí, qué tarjeta toca. El `min` es para el último píxel, donde
      // el avance vale exactamente 1 y la cuenta se saldría por arriba.
      const toca = Math.min(total - 1, Math.floor(avance * total));
      if (toca === ahora) return;
      ahora = toca;

      // Solo escribir, que es la regla del latido compartido. Ver vaiven.ts.
      e.dataset.tarjeta = String(toca);

      // Y SI SE HA LLEGADO AL FINAL DE LA CARTA. Lo de abajo —el bolso— no
      // se puede tocar mientras quedan apartados por leer: arrastrando una
      // cosa con el dedo, el gesto se lo come el bolso y la carta deja de
      // pasar, que es justo lo contrario de lo que esta pantalla pide
      // mientras hay texto que ver. Al llegar al último apartado ya no hay
      // nada que pasar y el bolso se suelta.
      if (toca === total - 1) e.dataset.fin = "si";
      else delete e.dataset.fin;

      // Y A CADA TARJETA, SI YA PASÓ O SI AÚN NO HA LLEGADO. Es lo que le da
      // dirección al relevo: la que se va sube y se esconde por arriba, bajo
      // la cabecera, y la que entra llega desde abajo. En CSS esto no se
      // puede decir —no sabe comparar el número de la escena con el de la
      // tarjeta—, así que se escribe aquí, que además es una palabra por
      // tarjeta y solo cuando el número cambia.
      for (const [i, t] of fichas.entries()) {
        t.dataset.estado = i === toca ? "ahora" : i < toca ? "pasada" : "porVenir";
      }

      // Y LA CAJA, AL ALTO DE LA QUE ENTRA. Es escribir un número ya medido,
      // que es lo que pide el latido: medir aquí dentro no se puede, y de
      // medir ya se encarga el observador de ahí arriba.
      aplicarAlto(toca);
    });

    return () => {
      window.removeEventListener("resize", remedir);
      ojo.disconnect();
      baja();
      // Y SE DESHACE LO QUE SE PUSO. Esto no es solo limpieza de salida: si
      // la pantalla se queda sin alto —girando el teléfono— hay que volver
      // a la carta entera, y con la marca del pase puesta y las tarjetas
      // con su estado escrito, la rama de «sin pase» no manda.
      delete p.dataset.pase;
      delete e.dataset.tarjeta;
      delete e.dataset.fin;
      for (const t of fichas) delete t.dataset.estado;
      marco?.style.removeProperty("--cp-alto");
    };
  }, [total, hayPase]);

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
        {/* ARRIBA, LA CAJA DE LAS TARJETAS CON SUS RAYAS; ABAJO, EL PIE. Y
            el hueco que sobra, repartido en tres partes iguales: encima de
            la caja, entre la caja y el pie, y debajo del pie. Lo reparte el
            propio CSS, ver `space-evenly` en CartaPase.css. */}
        <div className="cp-bloque">
          {/* LA CABECERA, QUE NO PASA. Va dentro de la misma mancha que las
              tarjetas y encima de ellas: lo que se presenta una vez y se
              queda, mientras debajo se van relevando los apartados. */}
          {cabecera ? <div className="cp-cabecera">{cabecera}</div> : null}

          {/* LA CAJA MIDE LO QUE LA TARJETA MÁS ALTA DE LAS SEIS, y eso no
              hay que calcularlo: las seis van en la misma casilla de una
              rejilla, y una casilla mide lo que el mayor de los que están
              dentro. Antes la caja se quedaba con todo el hueco que
              sobrase, así que su alto no tenía nada que ver con lo que
              había dentro y los blancos de alrededor salían de casualidad.

              LAS SEIS ESTÁN PUESTAS y solo se ve una. Puestas y quitadas
              según toca, cada cambio sería un trozo de página nuevo a
              mitad de scroll, y además un lector de pantalla solo
              encontraría la que estuviera puesta: la carta se leería a
              cachos. Así está entera. */}
          <div className="cp-marco">
            {tarjetas.map((t, i) => (
              <article className="cp-tarjeta" key={t.id} data-indice={i}>
                <div className="cp-tarjeta-dentro">{t.contenido}</div>
              </article>
            ))}
          </div>

          {/* POR DÓNDE SE VA. Sin nada, el pase es una página que no baja:
              se ve que algo cambia, pero no cuánto queda. Son rayas y no
              nombres porque con los seis nombres escritos había una fila
              de rótulos compitiendo con el texto de la tarjeta; así se lee
              de un vistazo y no se lee, que es lo que tiene que hacer.
              Es un adorno y no unos botones: moverse por aquí es bajar, y
              un atajo que salta de tarjeta dejaría la pista y la tarjeta
              contando cosas distintas. */}
          <ol className="cp-cuenta" aria-hidden="true">
            {tarjetas.map((t, i) => (
              <li key={t.id} className="cp-raya" data-indice={i} />
            ))}
          </ol>
        </div>

        {/* Y ABAJO, LO QUE NO CAMBIA. Está a la vista durante todo el pase
            y no detrás de él: así la pantalla no se queda medio vacía
            mientras pasan las tarjetas, y lo de abajo se puede tocar desde
            el primer momento. */}
        {pie ? <div className="cp-pie">{pie}</div> : null}
      </div>
    </div>
  );
}
