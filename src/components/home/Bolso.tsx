"use client";

import { useCallback, useEffect, useRef } from "react";
import LangText from "@/components/shared/LangText";
import "./Bolso.css";

// LO QUE LLEVO EN EL BOLSO.
//
// La carta de arriba cuenta de dónde vengo; esto cuenta cómo soy sin decir ni
// una palabra, que es la manera en que se conoce a alguien de verdad: viéndole
// las cosas. El bolso está puesto abajo a la izquierda y lo que lleva dentro,
// desparramado a su derecha, como si acabara de vaciarse.
//
// SE PUEDEN COGER Y MOVER, todos menos el bolso. No sirve para nada y ese es
// el motivo: una página que deja tocar algo se recuerda distinto de una que
// solo se mira, y aquí el precio de dejar tocar es que alguien descoloque un
// ratón de mentira.
//
// ── PARA AÑADIR UN OBJETO NUEVO ──────────────────────────────────────────
// 1. El recorte en PNG con el fondo transparente, convertido a webp en
//    public/bolso/ (el resto del sitio va en webp; un PNG de estos pesa diez
//    veces más y aquí hay ocho).
// 2. Una línea en ESTA lista, y ya está. El tamaño NO se pone en píxeles:
//    se pone cuánto mide la cosa de verdad, en centímetros, y de ahí sale
//    sola la escala. Es lo que hace que el portátil sea más grande que el
//    móvil sin tener que ir probando números, y lo que mantiene la cuenta
//    cuando el bolso se vea en un teléfono.
// 3. `x` e `y` son dónde cae su centro, en tanto por ciento de la caja. Hay
//    sitio de sobra a la derecha; lo único que no se puede es pisar al bolso,
//    que ocupa hasta el 37 %.

/** El ancho que representa la caja entera, en centímetros. Es la regla de la
 *  que cuelgan todos los tamaños: cambiarlo encoge o agranda la escena entera
 *  sin tocar ni un objeto. */
const ANCHO_ESCENA_CM = 132;

type Objeto = {
  id: string;
  /** El archivo en public/bolso, sin extensión. */
  archivo: string;
  nombre: { es: string; en: string };
  /** Lo que mide de ancho en la vida real. De aquí sale el tamaño en pantalla. */
  cm: number;
  /** Dónde cae su centro, en % de la caja. */
  x: number;
  y: number;
  /** Lo tirado que está. */
  giro: number;
};

const OBJETOS: Objeto[] = [
  { id: "cascos",   archivo: "cascos",   nombre: { es: "Cascos", en: "Headphones" },       cm: 18,  x: 47, y: 31, giro: -9 },
  { id: "camara",   archivo: "camara",   nombre: { es: "Cámara", en: "Camera" },           cm: 9.5, x: 61, y: 19, giro: 7 },
  { id: "mac",      archivo: "mac",      nombre: { es: "Portátil", en: "Laptop" },         cm: 35,  x: 58, y: 68, giro: -4 },
  { id: "botella",  archivo: "botella",  nombre: { es: "Botella", en: "Bottle" },          cm: 9,   x: 72, y: 36, giro: 12 },
  { id: "iphone",   archivo: "iphone",   nombre: { es: "Móvil", en: "Phone" },             cm: 7.8, x: 79, y: 70, giro: -14 },
  { id: "nintendo", archivo: "nintendo", nombre: { es: "Consola", en: "Console" },         cm: 24,  x: 88, y: 30, giro: 5 },
  { id: "raton",    archivo: "raton",    nombre: { es: "Ratón", en: "Mouse" },             cm: 7,   x: 93, y: 72, giro: 16 },
];

/** Cuánto se mueve con cada flecha del teclado, en % de la caja. */
const PASO_TECLA = 1.5;

/** HASTA DÓNDE PUEDE LLEGAR UNA COSA.
 *
 *  El tope no puede ser un número fijo: las coordenadas son el CENTRO del
 *  objeto, así que topar el centro al 2 % deja que al portátil se le salga
 *  medio cuerpo por el filo y la bandeja se lo recorte. El tope de cada uno
 *  depende de lo que mide él, y por eso se calcula con su media anchura y su
 *  media altura puestas en tanto por ciento de la caja.
 *
 *  Y SE MIDE CON EL RECTÁNGULO, no con `offsetWidth`, aunque parezca lo
 *  contrario. `offsetWidth` da la caja del elemento sin contar que está
 *  torcido ni que al cogerlo crece un 8 %, y el hueco que dejan esas dos
 *  cosas se veía: tirando una cosa contra el filo le asomaba una esquina de
 *  hasta veintidós píxeles, que la bandeja recortaba. El rectángulo es lo
 *  que de verdad ocupa en pantalla, giro y realce incluidos.
 *
 *  Es una medida por movimiento, que es justo lo que el vaivén de la portada
 *  existe para evitar. Aquí vale: allí eran treinta elementos en cada
 *  fotograma de un scroll, y esto es uno solo mientras una mano lo arrastra. */
function atar(el: HTMLElement, caja: DOMRect, x: number, y: number) {
  const propio = el.getBoundingClientRect();
  const medioX = (propio.width / 2 / caja.width) * 100;
  const medioY = (propio.height / 2 / caja.height) * 100;
  return {
    x: Math.max(medioX, Math.min(100 - medioX, x)),
    y: Math.max(medioY, Math.min(100 - medioY, y)),
  };
}

export default function Bolso() {
  const escena = useRef<HTMLDivElement>(null);
  // Dónde está cada cosa AHORA. Vive en una caja aparte y no en el estado de
  // React a propósito: mientras se arrastra esto cambia en cada fotograma, y
  // pedirle a React que vuelva a pintar sesenta veces por segundo para correr
  // una imagen unos píxeles es gastarse el presupuesto en lo que menos
  // importa. Es la misma regla que sigue el vaivén de la portada.
  const sitios = useRef(new Map<string, { x: number; y: number }>());

  const colocar = useCallback((el: HTMLElement, x: number, y: number) => {
    el.style.setProperty("--bo-x", `${x}%`);
    el.style.setProperty("--bo-y", `${y}%`);
  }, []);

  // Cada uno a su sitio de salida. Se hace al montar y no en el atributo
  // `style` del JSX porque a partir de aquí manda el ratón: si el sitio
  // viniera escrito en el JSX, cualquier repintado de React devolvería los
  // objetos a donde estaban.
  useEffect(() => {
    const raiz = escena.current;
    if (!raiz) return;
    for (const o of OBJETOS) {
      sitios.current.set(o.id, { x: o.x, y: o.y });
      const el = raiz.querySelector<HTMLElement>(`[data-objeto="${o.id}"]`);
      if (el) colocar(el, o.x, o.y);
    }
  }, [colocar]);

  // EL ARRASTRE. Con eventos de puntero y no de ratón: así el dedo, el lápiz y
  // el ratón entran por la misma puerta y no hay que escribir el mismo código
  // tres veces.
  const alAgarrar = (e: React.PointerEvent<HTMLElement>, id: string) => {
    const raiz = escena.current;
    const el = e.currentTarget;
    if (!raiz) return;

    const caja = raiz.getBoundingClientRect();
    const sitio = sitios.current.get(id);
    if (!sitio) return;

    // De dónde lo ha cogido, para que no dé un salto y se centre en el dedo:
    // la diferencia entre donde está el puntero y donde está el centro.
    const desvioX = ((e.clientX - caja.left) / caja.width) * 100 - sitio.x;
    const desvioY = ((e.clientY - caja.top) / caja.height) * 100 - sitio.y;

    // El puntero se queda atado a este elemento aunque se salga de él: sin
    // esto, moviendo deprisa el ratón se adelanta a la imagen, sale de ella y
    // el objeto se suelta solo a medio camino.
    el.setPointerCapture(e.pointerId);
    el.dataset.agarrado = "si";

    const mover = (ev: PointerEvent) => {
      const c = raiz.getBoundingClientRect();
      // Atado a la bandeja: nada se puede tirar fuera ni asomar por el filo.
      const { x, y } = atar(
        el,
        c,
        ((ev.clientX - c.left) / c.width) * 100 - desvioX,
        ((ev.clientY - c.top) / c.height) * 100 - desvioY
      );
      sitios.current.set(id, { x, y });
      colocar(el, x, y);
    };

    const soltar = () => {
      delete el.dataset.agarrado;
      el.removeEventListener("pointermove", mover);
      el.removeEventListener("pointerup", soltar);
      el.removeEventListener("pointercancel", soltar);
    };

    el.addEventListener("pointermove", mover);
    el.addEventListener("pointerup", soltar);
    el.addEventListener("pointercancel", soltar);
  };

  // Y CON EL TECLADO, que es lo que convierte esto de un juguete de ratón en
  // algo que puede usar cualquiera. Con el objeto enfocado, las flechas lo
  // mueven; es la misma caja de sitios, así que da igual por dónde se haya
  // movido antes.
  const alTeclear = (e: React.KeyboardEvent<HTMLElement>, id: string) => {
    const flechas: Record<string, [number, number]> = {
      ArrowLeft: [-PASO_TECLA, 0],
      ArrowRight: [PASO_TECLA, 0],
      ArrowUp: [0, -PASO_TECLA],
      ArrowDown: [0, PASO_TECLA],
    };
    const paso = flechas[e.key];
    if (!paso) return;
    e.preventDefault();
    const sitio = sitios.current.get(id);
    const caja = escena.current?.getBoundingClientRect();
    if (!sitio || !caja) return;
    const { x, y } = atar(e.currentTarget, caja, sitio.x + paso[0], sitio.y + paso[1]);
    sitios.current.set(id, { x, y });
    colocar(e.currentTarget, x, y);
  };

  return (
    <section className="bolso">
      <h3 className="bolso-titulo">
        <LangText es="Lo que llevo en el bolso" en="What's in my bag" />
      </h3>
      {/* La invitación va escrita: un objeto que se puede coger no lo parece
          hasta que alguien lo intenta, y casi nadie lo intenta sin más. */}
      <p className="bolso-pista">
        <LangText
          es="Cógelos y colócalos donde quieras. El bolso se queda."
          en="Pick them up and put them wherever. The bag stays put."
        />
      </p>

      <div className="bolso-escena" ref={escena}>
        {/* El bolso. No se agarra, así que no es un botón ni lleva nada que
            responda: es el decorado contra el que se entiende lo demás. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="bolso-saco"
          src="/bolso/bolso.webp"
          alt="Mi bolso, abierto"
          width={801}
          height={856}
          draggable={false}
        />

        {OBJETOS.map(o => (
          <button
            key={o.id}
            type="button"
            className="bolso-cosa"
            data-objeto={o.id}
            style={{
              // El tamaño SÍ va aquí: no cambia nunca, y sale de lo que mide
              // la cosa en la vida real contra el ancho que representa la
              // caja. El giro, igual.
              ["--bo-ancho" as string]: `${((o.cm / ANCHO_ESCENA_CM) * 100).toFixed(2)}%`,
              ["--bo-giro" as string]: `${o.giro}deg`,
            }}
            onPointerDown={e => alAgarrar(e, o.id)}
            onKeyDown={e => alTeclear(e, o.id)}
            /* Para quien lo escuche leído: qué es y qué se puede hacer con
               ello. Sin esto sería un botón con una imagen y nada más. */
            aria-label={o.nombre.es}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/bolso/${o.archivo}.webp`} alt="" draggable={false} />
          </button>
        ))}
      </div>
    </section>
  );
}
