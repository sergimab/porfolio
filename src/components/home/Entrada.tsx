"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import NombreScript from "@/components/sobre-mi/NombreScript";
import "./Entrada.css";

/* LA ENTRADA DE LA PORTADA: quién manda los tiempos.
   El aspecto está en Entrada.css, y ahí está también explicado el reparto. Aquí
   solo se escribe el nombre, se mide dónde tiene que acabar y se da el aviso.

   NO ES UN NOMBRE PARECIDO, ES EL MISMO. Lo que se escribe en mitad de la
   pantalla es el rótulo de la marca —el de la ese y la eme en cursiva, el mismo
   componente que usa la portada de «Sobre mí»— y al terminar se va al hueco
   exacto que ocupa allí, medido en el momento. Por eso el viaje se lee como una
   palabra que se coloca y no como un texto que se apaga y otro que aparece. */
const PALABRA = "sergiosamente";

/* LOS TIEMPOS, en milisegundos.
   RESPIRO es el silencio antes de la primera letra: sin él la palabra ya está
   empezada cuando el ojo llega. LETRA es rápido a propósito —son trece y a
   setenta se haría larga—. POSO es la palabra entera, quieta, lo justo para
   leerla. APERTURA es lo que tarda lo último en entrar, y manda sobre el viaje:
   hasta que no acaba no se puede quitar el estado, o lo que siguiera a medio
   camino daría un salto. */
const RESPIRO = 160;
const LETRA = 46;
const POSO = 300;
const APERTURA = 1000;

export default function Entrada() {
  const [letras, setLetras] = useState(0);
  const [viaja, setViaja] = useState(false);
  const [fuera, setFuera] = useState(false);
  const palabraRef = useRef<HTMLSpanElement>(null);
  const reglaRef = useRef<HTMLSpanElement>(null);
  const capaRef = useRef<HTMLDivElement>(null);

  /* EL CUERPO SE MIDE, NO SE ELIGE.
     «sergiosamente» son trece letras y dos de ellas van en una cursiva al doble
     de cuerpo, así que la palabra es larguísima para lo que mide de alto: un
     tamaño en `vw` que quepa en un teléfono deja el nombre ridículo en un
     monitor, y uno que luzca en el monitor se sale de la pantalla en el
     teléfono. Así que se pregunta: hay un gemelo escondido con la palabra
     entera, se mira cuánto ocupa y se escala el cuerpo hasta que cabe con sus
     márgenes. Se mide dos veces porque la cursiva de la marca viene de fuera y
     la primera medida puede caer antes de que llegue. */
  useLayoutEffect(() => {
    const capa = capaRef.current;
    const regla = reglaRef.current;
    if (!capa || !regla) return;

    const ajustar = () => {
      const ancho = regla.getBoundingClientRect().width;
      const cuerpo = parseFloat(getComputedStyle(regla).fontSize);
      const sitio = window.innerWidth - 36;
      if (!ancho || !cuerpo || ancho <= sitio) return;
      capa.style.setProperty("--entrada-cuerpo", `${(cuerpo * sitio) / ancho}px`);
    };

    ajustar();
    let vivo = true;
    document.fonts?.ready.then(() => {
      if (vivo) ajustar();
    });
    return () => {
      vivo = false;
    };
  }, []);

  useEffect(() => {
    const capa = capaRef.current;
    const raiz = capa?.closest<HTMLElement>("[data-apertura]");
    if (!capa || !raiz) return;

    // ¿LA LLEVA ESTA VISITA? Dos motivos para que no: que la página no sea la
    // portada —entonces no viene el estado `si`— o que la entrada ya se haya
    // visto en esta sesión. Lo segundo lo sabe `sessionStorage`, y se pregunta
    // aquí y no solo por la marca del <html>: esa la pone el guion del layout
    // al cargar el documento, y llegando desde otra página del sitio no hay
    // carga ninguna. `sessionStorage` y no `localStorage` porque la sesión es
    // la visita: otro día la portada se vuelve a presentar.
    const yaVista = () => {
      try {
        return !!sessionStorage.getItem("entrada-vista");
      } catch {
        return false;
      }
    };
    if (raiz.dataset.apertura !== "si" || yaVista()) {
      // El estado se cierra a mano porque aquí viene abierto: el servidor
      // escribe `si` siempre, y es este el momento en que se sabe que no toca.
      raiz.dataset.apertura = "no";
      document.documentElement.dataset.entradaVista = "si";
      setFuera(true);
      return;
    }

    // APUNTADA AL EMPEZAR Y NO AL TERMINAR: recargando a mitad de la entrada,
    // lo que quiere quien recarga es ver la página, no la cortina otra vez.
    try {
      sessionStorage.setItem("entrada-vista", "1");
    } catch {
      /* navegación privada con el almacén cerrado: la entrada se repetirá, que
         es lo de menos */
    }

    const relojes: number[] = [];
    const acabar = () => {
      raiz.dataset.apertura = "no";
      // La marca del <html>, solo ahora. Puesta antes apagaría las reglas que
      // mantienen la página escondida, que es justo lo que la entrada necesita
      // mientras dura. Desde aquí sirve para lo que venga después sin recargar.
      document.documentElement.dataset.entradaVista = "si";
      window.dispatchEvent(new Event("entrada-fin"));
    };

    // QUIEN HA PEDIDO QUE NADA SE MUEVA ve la portada directamente, sin media
    // entrada más corta.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setFuera(true);
      acabar();
      return;
    }

    for (let i = 1; i <= PALABRA.length; i++) {
      relojes.push(window.setTimeout(() => setLetras(i), RESPIRO + i * LETRA));
    }

    const arranque = RESPIRO + PALABRA.length * LETRA + POSO;
    relojes.push(
      window.setTimeout(() => {
        colocar(raiz);
        raiz.dataset.apertura = "abriendo";
        setViaja(true);
      }, arranque),
    );

    relojes.push(window.setTimeout(acabar, arranque + APERTURA));
    relojes.push(window.setTimeout(() => setFuera(true), arranque + APERTURA + 60));

    return () => relojes.forEach(clearTimeout);
  }, []);

  /* DÓNDE TIENE QUE ACABAR LA PALABRA.
     Se mide en el momento y no se calcula: el rótulo de «Sobre mí» cambia de
     cuerpo con el ancho de la pantalla, y además la portada lo va colocando a
     su manera según se baja. Cualquier número escrito aquí estaría mal en
     cuanto cambiara una de las dos cosas. Lo que se guarda es el trayecto de
     centro a centro y cuánto hay que encoger. */
  function colocar(raiz: HTMLElement) {
    const palabra = palabraRef.current;
    const destino = document.querySelector<HTMLElement>(".sm-nombre");
    if (!palabra || !destino) return;

    // El panel de abajo está apartado mientras dura la entrada, así que
    // preguntarle ahora dónde cae el rótulo daría el sitio del que viene, no el
    // suyo. Se le quita el apartado, se mide y se le vuelve a poner DENTRO DE
    // LA MISMA TAREA: el navegador no pinta nada entre una línea y la
    // siguiente, así que por fuera no ha pasado nada.
    const antes = raiz.dataset.apertura;
    raiz.dataset.apertura = "midiendo";
    const hueco = destino.getBoundingClientRect();
    raiz.dataset.apertura = antes;

    const ahora = palabra.getBoundingClientRect();
    // Si el hueco no se ha podido medir —el panel aún sin montar, que llega por
    // su lado— la palabra se queda donde está y se apaga sin más. Mejor eso que
    // mandarla a la esquina de arriba a la izquierda.
    if (!ahora.width || !hueco.width) return;

    const escala = hueco.width / ahora.width;
    const x = hueco.left + hueco.width / 2 - (ahora.left + ahora.width / 2);
    const y = hueco.top + hueco.height / 2 - (ahora.top + ahora.height / 2);
    palabra.style.transform = `translate(${x}px, ${y}px) scale(${escala})`;
  }

  if (fuera) return null;

  return (
    <div className="entrada-capa" ref={capaRef} data-viaja={viaja ? "si" : "no"} aria-hidden="true">
      {/* Escondido para quien escucha la página: el nombre ya lo dicen el
          titular de la portada y el saludo de la cabecera, y una palabra que se
          escribe sola a trozos se leería letra a letra. */}
      <span className="entrada-palabra" ref={palabraRef}>
        <NombreScript texto={PALABRA.slice(0, letras)} />
        {!viaja && <span className="entrada-cursor" />}
      </span>
      {/* El gemelo que se usa para medir. Lleva la palabra entera desde el
          principio y no se ve nunca; sin él habría que adivinar cuánto va a
          ocupar algo que todavía no está escrito. */}
      <span className="entrada-palabra entrada-regla" ref={reglaRef}>
        <NombreScript texto={PALABRA} />
      </span>
    </div>
  );
}
