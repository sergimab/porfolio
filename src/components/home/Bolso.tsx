"use client";

import { useCallback, useEffect, useRef } from "react";
import { useLang } from "@/components/shared/useLang";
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
// EL ANCHO DE LA ESCENA EN CENTÍMETROS DE VERDAD. De aquí sale el tamaño de
// cada cosa: un portátil de 35 cm ocupa 35 de estos 238, y así los objetos
// guardan entre ellos la proporción que tienen en la mano.
//
// Eran 132 cuando la bandeja era un recuadro estrecho debajo de la carta. Al
// pasar a ser el pie del pase, la escena llega de filo a filo de la pantalla:
// con 132, un portátil se habría quedado con una cuarta parte del ancho. Con
// 238 las cosas miden lo mismo que antes y lo que ha crecido es la mesa.
const ANCHO_ESCENA_CM = 238;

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
  // Los centímetros son los de verdad, no los de la imagen. El lápiz mide
  // nueve milímetros DE GRUESO y por eso sale tan fino: es un lápiz visto de
  // canto, y si se le pusiera un número mayor para que «se viera mejor»
  // dejaría de encajar con todo lo demás, que es lo único que hace que el
  // montón parezca un montón de cosas de verdad.
  { id: "cascos",   archivo: "cascos",   nombre: { es: "Cascos", en: "Headphones" },     cm: 18,  x: 28, y: 27, giro: -9 },
  { id: "ipad",     archivo: "ipad",     nombre: { es: "iPad", en: "iPad" },             cm: 18,  x: 54, y: 52, giro: 6 },
  { id: "mac",      archivo: "mac",      nombre: { es: "Portátil", en: "Laptop" },       cm: 35,  x: 35, y: 77, giro: -4 },
  { id: "nintendo", archivo: "nintendo", nombre: { es: "Consola", en: "Console" },       cm: 24,  x: 88, y: 21, giro: 5 },
  { id: "botella",  archivo: "botella",  nombre: { es: "Botella", en: "Bottle" },        cm: 9,   x: 62, y: 25, giro: 12 },
  { id: "camara",   archivo: "camara",   nombre: { es: "Cámara", en: "Camera" },         cm: 9.5, x: 42, y: 16, giro: 7 },
  { id: "chicles",  archivo: "chicles",  nombre: { es: "Chicles", en: "Chewing gum" },   cm: 10,  x: 79, y: 48, giro: -17 },
  { id: "perfume",  archivo: "perfume",  nombre: { es: "Perfume", en: "Perfume" },       cm: 8,   x: 30, y: 53, giro: -6 },
  { id: "laca",     archivo: "laca",     nombre: { es: "Laca", en: "Hairspray" },        cm: 5.3, x: 66, y: 73, giro: 15 },
  // EL MÓVIL VENÍA A LA MITAD DE SU TAMAÑO, y no era este número: era que su
  // recorte llegaba dentro de un lienzo cuadrado en el que el teléfono solo
  // ocupaba el 48 % del ancho, así que los 7,8 cm se repartían entre el
  // teléfono y el aire de los lados. El lienzo está recortado a ras y ahora
  // estos 7,8 son los del teléfono. Ojo con esto al añadir objetos nuevos:
  // el recorte tiene que ir pegado a la cosa, sin margen.
  { id: "iphone",   archivo: "iphone",   nombre: { es: "Móvil", en: "Phone" },           cm: 7.8, x: 73, y: 78, giro: -14 },
  { id: "raton",    archivo: "raton",    nombre: { es: "Ratón", en: "Mouse" },           cm: 7,   x: 95, y: 73, giro: 16 },
  { id: "pencil",   archivo: "pencil",   nombre: { es: "Apple Pencil", en: "Apple Pencil" }, cm: 0.9, x: 91, y: 53, giro: 24 },
  // Las cuatro últimas son las más grandes del montón después del portátil, y
  // por eso van donde había hueco de verdad: una gorra tumbada ocupa lo que
  // ocupan tres móviles juntos.
  { id: "gorra",    archivo: "gorra",    nombre: { es: "Gorra", en: "Cap" },             cm: 27,  x: 60, y: 76, giro: -12 },
  { id: "vans",     archivo: "vans",     nombre: { es: "Zapatillas", en: "Sneakers" },   cm: 23,  x: 84, y: 65, giro: -6 },
  { id: "libro",    archivo: "libro",    nombre: { es: "Libro", en: "Book" },            cm: 15.5, x: 46, y: 33, giro: 5 },
  { id: "tarot",    archivo: "tarot",    nombre: { es: "Tarot", en: "Tarot cards" },     cm: 19,  x: 70, y: 36, giro: 10 },
];

/** Cuánto se mueve con cada flecha del teclado, en % de la caja. */
const PASO_TECLA = 1.5;

/** LA ÚNICA RAYA QUE QUEDA, Y NO ES UNA CAJA.
 *
 *  Las cosas se mueven por donde quieran: por encima de la carta, por debajo,
 *  a donde sea. No hay bandeja que las encierre. Lo único que se vigila es
 *  que ninguna se salga por un lado de la PÁGINA, y no por capricho: un
 *  elemento que asoma por la derecha ensancha el documento, y el navegador
 *  responde poniéndole una barra horizontal al sitio entero. Se arrastra un
 *  ratón de mentira y se descoloca la web.
 *
 *  Arriba y abajo no hace falta vigilar nada. El objeto va donde va el dedo
 *  y el dedo no se sale de la ventana, así que solo, como mucho, asoma media
 *  cosa; y por arriba y por abajo asomar no ensancha nada, porque para eso
 *  ya está el scroll de siempre.
 *
 *  Se mide con el rectángulo y no con `offsetWidth` porque es el que sabe que
 *  el objeto está torcido y que al cogerlo crece un 8 %. Es una medida por
 *  movimiento, que es justo lo que el vaivén de la portada existe para
 *  evitar; aquí vale, porque allí eran treinta elementos en cada fotograma de
 *  un scroll y esto es uno solo mientras una mano lo arrastra. */
function noSalirsePorUnLado(el: HTMLElement, caja: DOMRect, x: number) {
  const medio = el.getBoundingClientRect().width / 2;
  const ancho = document.documentElement.clientWidth;
  const aPorCiento = (px: number) => ((px - caja.left) / caja.width) * 100;
  return Math.max(aPorCiento(medio + 2), Math.min(aPorCiento(ancho - medio - 2), x));
}

export default function Bolso() {
  const lang = useLang();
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

  // CERRADO HASTA EL FINAL DE LA CARTA, Y SOLO DONDE HACE FALTA. El bolso es
  // el pie del pase y está a la vista desde el primer apartado, pero con el
  // dedo arrastrar una cosa es el MISMO GESTO que pasar de apartado, y el
  // bolso se lo quedaba: el dedo movía una zapatilla y la carta se paraba en
  // seco. Mientras quede carta, las cosas le devuelven el gesto al scroll.
  //
  // EN ESCRITORIO NO SE CIERRA NUNCA. Allí el pase va con la rueda y el
  // arrastre con el botón del ratón, que son dos cosas distintas y no se
  // pisan: se puede cambiar de apartado con una cosa a medio mover. Cerrarlo
  // allí era quitar algo sin arreglar nada.
  //
  // El corte es tener cabecera o no, que es lo que dice si la presentación
  // se ha salido del pase: así el cierre y el reparto de la pantalla no
  // pueden descompasarse. Ver SOLO_ESTRECHO en SobreMi.tsx.
  //
  // Y se pregunta al pase y no a un estado propio: quien lleva la cuenta es
  // él y esto corre en cada fotograma de scroll. Donde no hay pase —quien
  // pide menos movimiento, o el bolso puesto en cualquier otro sitio— no hay
  // nada que esperar.
  const cerrado = useCallback(() => {
    const pista = escena.current?.closest<HTMLElement>(".cp-pista[data-pase]");
    const esc = pista?.querySelector<HTMLElement>(".cp-escena");
    if (!esc || !esc.querySelector(".cp-cabecera")) return false;
    return !esc.dataset.fin;
  }, []);

  // EL ARRASTRE. Con eventos de puntero y no de ratón: así el dedo, el lápiz y
  // el ratón entran por la misma puerta y no hay que escribir el mismo código
  // tres veces.
  const alAgarrar = (e: React.PointerEvent<HTMLElement>, id: string) => {
    const raiz = escena.current;
    const el = e.currentTarget;
    if (!raiz || cerrado()) return;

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
      const x = noSalirsePorUnLado(el, c, ((ev.clientX - c.left) / c.width) * 100 - desvioX);
      const y = ((ev.clientY - c.top) / c.height) * 100 - desvioY;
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
    if (!paso || cerrado()) return;
    e.preventDefault();
    const sitio = sitios.current.get(id);
    const caja = escena.current?.getBoundingClientRect();
    if (!sitio || !caja) return;
    const x = noSalirsePorUnLado(e.currentTarget, caja, sitio.x + paso[0]);
    const y = sitio.y + paso[1];
    sitios.current.set(id, { x, y });
    colocar(e.currentTarget, x, y);
  };

  // SIN RÓTULO Y SIN INSTRUCCIONES. Llevaba un «Lo que llevo en el bolso» y
  // un «cógelos y colócalos donde quieras», y los dos sobraban: lo primero lo
  // dice el bolso, que para eso está, y lo segundo se descubre solo con pasar
  // el ratón por encima —la mano cambia a la de agarrar y la cosa se
  // levanta—. Explicar por escrito lo que la propia pieza ya enseña es dudar
  // de ella.
  // Para quien no ve la pantalla sí hay que decirlo, y se dice donde toca: en
  // el nombre de cada objeto, que es un botón.
  return (
    <section
      className="bolso"
      aria-label={lang === "en" ? "What's in my bag" : "Lo que llevo en el bolso"}
    >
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
            /* Para quien lo escuche leído: qué es y que se puede mover. Es
               lo único que queda del texto que había arriba, y es justo el
               caso en que hacía falta: sin ver la pantalla no hay cursor que
               cambie ni objeto que se levante. */
            aria-label={
              lang === "en"
                ? `${o.nombre.en}, drag to move it`
                : `${o.nombre.es}, arrástralo para moverlo`
            }
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/bolso/${o.archivo}.webp`} alt="" draggable={false} />
          </button>
        ))}
      </div>
    </section>
  );
}
