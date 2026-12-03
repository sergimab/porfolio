"use client";

import { useEffect, useRef, useState } from "react";

// UNA DE LAS CUATRO PIEZAS: un vídeo vertical que se comporta como una imagen
// que se mueve.
//
// Sin controles y sin sonido, y eso no es un descuido. Son bucles de seis
// segundos: no hay volumen que bajar, ni minutaje por el que moverse, ni un
// final al que llegar. Una barra de reproducción debajo prometería unos mandos
// que no hacen falta.
//
// ARRANCA SOLO CUANDO SE VE, y se para al salir de pantalla. Son cuatro vídeos
// en una fila: dejándolos correr todos a la vez se descodifican cuatro
// secuencias para mirar una, que en un portátil es el ventilador y en un móvil
// la batería. `preload="none"` remata lo mismo por el lado de la descarga:
// hasta que la pieza no se acerca al borde de la pantalla no se pide ni un
// byte.
//
// Y SI SE PIDE MENOS MOVIMIENTO, no arranca. Queda el cartel —un fotograma del
// propio vídeo— y un botón para verlo a quien quiera. Cuatro animaciones en
// bucle a la vez son exactamente lo que molesta a quien activa ese ajuste.
export default function Pieza({
  src,
  poster,
  titulo,
}: {
  src: string;
  poster?: string;
  /** No se enseña: es lo que lee quien no ve la pieza. Un vídeo sin pie y sin
   *  texto alternativo es un hueco silencioso para un lector de pantalla. */
  titulo: string;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const caja = useRef<HTMLDivElement>(null);
  // Nulo mientras no se sabe: el ajuste se lee en el navegador, y decidirlo
  // antes daría un parpadeo entre lo que pinta el servidor y lo que toca.
  const [quieto, setQuieto] = useState<boolean | null>(null);
  const [aMano, setAMano] = useState(false);

  useEffect(() => {
    const pregunta = window.matchMedia("(prefers-reduced-motion: reduce)");
    const leer = () => setQuieto(pregunta.matches);
    leer();
    pregunta.addEventListener("change", leer);
    return () => pregunta.removeEventListener("change", leer);
  }, []);

  useEffect(() => {
    const el = video.current;
    const zona = caja.current;
    if (!el || !zona || quieto === null) return;
    if (quieto && !aMano) return;

    const ojo = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          // `preload` se sube aquí y no en el atributo: es lo que retrasa la
          // descarga hasta que la pieza está a punto de verse.
          el.preload = "auto";
          el.play().catch(() => {
            // Algunos navegadores se niegan a arrancar solos aunque esté mudo.
            // No se insiste: queda el cartel, que ya cuenta lo que hay.
          });
        } else {
          el.pause();
        }
      },
      { rootMargin: "200px 0px", threshold: 0.01 }
    );
    ojo.observe(zona);
    return () => ojo.disconnect();
  }, [quieto, aMano]);

  return (
    <figure className="wrap-pieza" ref={caja}>
      {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
      <video
        ref={video}
        src={src}
        poster={poster}
        muted
        loop
        playsInline
        preload="none"
        aria-label={titulo}
      />
      {quieto && !aMano && (
        <button
          type="button"
          className="wrap-play"
          onClick={() => setAMano(true)}
          aria-label={`Reproducir ${titulo}`}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M8 5v14l11-7z" fill="currentColor" />
          </svg>
        </button>
      )}
    </figure>
  );
}
