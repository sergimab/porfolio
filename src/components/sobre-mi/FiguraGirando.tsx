"use client";

import { useEffect, useRef } from "react";
import { FIGURAS } from "./figuras";
import { apuntarAlVaiven } from "./vaiven";

// UNA FIGURA QUE GIRA CON EL SCROLL.
//
// No gira sola: gira porque la página se mueve. Es la diferencia entre un
// adorno que se agita delante de quien lee y un adorno que responde a lo que
// esa persona está haciendo. Si nadie toca la rueda del ratón, todo está
// quieto.
//
// El giro se calcula desde la posición de la figura en la ventana, no desde lo
// que se ha bajado en total: así cada una va a su aire según dónde esté, y la
// cuenta no depende de lo larga que sea la página.
//
// Se escribe directamente en el estilo del elemento y no en el estado de React:
// esto pasa en cada fotograma mientras se baja, y pedirle a React que vuelva a
// pintar sesenta veces por segundo para mover un adorno es tirar el presupuesto
// de la página en lo que menos importa.
export default function FiguraGirando({
  n,
  color,
  vueltas = 1,
  acercar = 0,
  escala = 0,
  enEstrecho = 0,
  cinta = true,
  className,
  style,
}: {
  /** Cuál de las figuras. El número es el del archivo. */
  n: number;
  /** Otro color en lugar de la tinta del sistema. Lo usan los discos de
   *  oficio, donde el trazo va recortado del cartón de la tarjeta. */
  color?: string;
  /** Cuántas vueltas da al cruzar la pantalla de abajo arriba. En negativo gira al revés. */
  vueltas?: number;
  /** Cuántos píxeles se arrima al centro de la pantalla al bajar. El lado no
   *  hay que decírselo: lo saca de dónde está ella, así que la de la izquierda
   *  va hacia la derecha y la de la derecha hacia la izquierda. */
  acercar?: number;
  /** Cuánto crece o encoge, en tanto por uno. 0,3 la deja un tercio más
   *  grande al final del recorrido; -0,3, un tercio más pequeña. */
  escala?: number;
  /** Cuánto de `acercar` se conserva en pantalla estrecha, en tanto por uno.
   *  Cero, que es lo de siempre, deja la figura sin viaje.
   *
   *  `acercar` VA EN PÍXELES Y LOS PÍXELES NO SON LO MISMO EN TODAS PARTES:
   *  arrimarse ciento cincuenta es un gesto pequeño en una portada de mil
   *  cuatrocientos y es cruzarse media pantalla en un teléfono de
   *  trescientos noventa. La fracción es la que hace que el viaje ocupe la
   *  misma parte de la pantalla en los dos sitios, que es lo que hace falta
   *  para que el gesto se lea igual.
   *
   *  A `escala` NO SE LE APLICA, y es a propósito: crecer un cuarenta por
   *  ciento es crecer un cuarenta por ciento mida lo que mida la pantalla,
   *  así que recortarlo allí no arreglaba nada y dejaba el teléfono con un
   *  gesto más pobre que el escritorio sin motivo. Antes esta fracción valía
   *  para las dos cosas y en un teléfono la figura acababa un ocho por
   *  ciento más grande en vez del treinta. */
  enEstrecho?: number;
  /** Si puede usar la cinta de scroll del navegador. Hay que decirle que NO
   *  cuando la figura va dentro de una caja recortada —los discos de oficio
   *  llevan `overflow: hidden` para redondearse—, porque entonces la cinta
   *  mide respecto a esa caja y no respecto a la página: la figura nunca se
   *  mueve dentro del disco, así que se quedaría quieta para siempre. Y
   *  también cuando el sitio de la figura lo pone otro `transform`, que la
   *  animación de la cinta pisaría. */
  cinta?: boolean;
  className?: string;
  style?: React.CSSProperties;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Quien pide menos movimiento se queda con la figura quieta, en su
    // inclinación de reposo. El adorno sigue estando; lo que no hay es baile.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // En estrecho, el viaje va a la baja y por defecto ni va. Está medido en
    // píxeles para una pantalla ancha, donde sobra sitio a los lados; a 390,
    // entero, las cuatro figuras acaban apiladas encima de la cara —probado—.
    // Quien lo quiera allí lo pide con `enEstrecho` y dice en cuánto. Es la
    // misma frontera que usa el deslizamiento de las rejillas.
    //
    // EL TAMAÑO NO SE RECORTA. Ver `enEstrecho`: un porcentaje de crecer vale
    // lo mismo en cualquier pantalla.
    const estrecho = window.matchMedia("(max-width: 700px)").matches;
    const recorte = estrecho ? enEstrecho : 1;
    const acercarReal = acercar * recorte;
    const escalaReal = escala;

    // ── LA CINTA DE SCROLL DEL NAVEGADOR, SI LA HAY ──────────────────────
    //
    // Mover una cosa con el scroll desde JavaScript tiene un techo que no
    // depende de lo bien escrito que esté: el cálculo va en el hilo
    // principal, y en un móvil el scroll por inercia no espera a nadie. Por
    // muy barata que sea la cuenta, el giro llega un fotograma tarde y se ve
    // a tirones.
    //
    // Los navegadores al día saben hacer esto solos: `animation-timeline:
    // view()` le dice al compositor «gira esto según dónde esté en la
    // pantalla», y lo mueve la tarjeta gráfica sin pasar por aquí. Entonces
    // esta figura no se apunta al latido: deja los tres números puestos y se
    // aparta.
    //
    // Lo que se le deja escrito son los EXTREMOS del recorrido, no la
    // posición de ahora. El `@keyframes` del CSS los interpola.
    //
    // Donde no exista, sigue el camino de siempre. Lo que falta en un
    // navegador viejo es finura, nunca el movimiento.
    const haycinta =
      cinta &&
      typeof CSS !== "undefined" &&
      typeof CSS.supports === "function" &&
      CSS.supports("animation-timeline", "view()");

    if (haycinta) {
      el.style.setProperty("--fg-vueltas", String(vueltas));
      if (acercarReal || escalaReal) {
        if (acercarReal) {
          // El lado hacia el que se arrima se decide UNA vez, con la figura
          // quieta y antes de que nada la haya movido. Es un dato fijo de
          // dónde está colgada, no algo que cambie al bajar.
          const r = el.getBoundingClientRect();
          const hacia = Math.sign(window.innerWidth / 2 - (r.left + r.width / 2)) || 1;
          el.style.setProperty("--fg-acercar", `${acercarReal * hacia}px`);
        }
        if (escalaReal) el.style.setProperty("--fg-escala-fin", `${1 + escalaReal}`);
      }
      return;
    }

    // Lo que la figura lleva movido en horizontal. Hace falta recordarlo para
    // poder descontarlo al medir; ver más abajo.
    let desvio = 0;

    // No mide: el latido compartido le pasa su rectángulo ya medido y el alto
    // de la ventana, y aquí dentro solo se escribe. Medir aquí volvería a
    // encadenar medida y escritura treinta veces por fotograma, que es de
    // donde salían los trompicones del móvil. Ver vaiven.ts.
    const pintar = (r: DOMRect, altoVentana: number) => {
      // 0 cuando la figura entra por abajo, 1 cuando sale por arriba.
      const avance = 1 - (r.top + r.height / 2) / altoVentana;
      el.style.setProperty("--fg-giro", `${avance * vueltas * 360}deg`);

      if (!acercarReal && !escalaReal) return;

      // MOVERSE Y CRECER VAN SIEMPRE EN EL MISMO SENTIDO, y empiezan donde
      // está la figura.
      //
      // Antes el cero estaba en media pantalla: la figura salía desviada, se
      // enderezaba al pasar por el centro y volvía a desviarse al otro lado.
      // Ida y vuelta en un recorrido repartido en una pantalla entera de
      // scroll, que de lejos no se lee como movimiento y deja solo el giro,
      // que ese sí se ve.
      //
      // Ahora el cero es el momento en que la figura acaba de entrar por
      // abajo, y de ahí en adelante se arrima a la foto y cambia de tamaño sin
      // volver atrás. Las de la portada se ven ya al cargar, con la página
      // arriba del todo: ahí el avance es negativo y el tope lo deja en cero,
      // así que arrancan exactamente donde las pone el CSS.
      //
      // Y ACOTADO entre 0 y 1 también por arriba: fuera de la pantalla el
      // avance se dispara —en una pared de seis mil píxeles, una figura del
      // final va por el ocho— y sin el tope salía con un tamaño del 4 % y
      // pegaba un salto al entrar.
      const centrado = Math.max(0, Math.min(1, avance));
      if (acercarReal) {
        // Hacia dónde está el centro de la pantalla desde ella. No se le pasa
        // como dato porque ella ya sabe dónde está.
        //
        // Y SE MIDE DESCONTANDO LO QUE YA SE HA MOVIDO. El rectángulo que da
        // el navegador viene con el desplazamiento aplicado, así que una
        // figura que empieza cerca del centro lo cruzaba al moverse, el lado
        // cambiaba de signo, volvía atrás, lo cruzaba otra vez... y acababa
        // vibrando. Restando el desvío se decide siempre desde su sitio.
        const centroQuieto = r.left + r.width / 2 - desvio;
        // `innerWidth` y no `clientWidth`: el primero se contesta de memoria y
        // el segundo obliga a recalcular la página, que es justo lo que no
        // puede pasar dentro del tiempo de pintar.
        const hacia = Math.sign(window.innerWidth / 2 - centroQuieto) || 1;
        desvio = centrado * acercarReal * hacia;
        el.style.setProperty("--fg-x", `${desvio.toFixed(1)}px`);
      }
      if (escalaReal) {
        el.style.setProperty("--fg-escala", `${(1 + centrado * escalaReal).toFixed(3)}`);
      }
    };

    return apuntarAlVaiven(el, pintar);
  }, [vueltas, acercar, escala, enEstrecho, cinta]);

  const f = FIGURAS.find(x => x.n === n) ?? FIGURAS[0];

  return (
    <span
      ref={ref}
      className={`figura-girando${className ? ` ${className}` : ""}`}
      aria-hidden="true"
      style={{
        // EL CUADRO ES CUADRADO SIEMPRE, y el trazo se dibuja dentro al tamaño
        // que le toca. Antes el cuadro tomaba la hechura del dibujo, así que
        // pedir «veinte por ciento de ancho» daba un alto distinto en cada
        // figura y ninguna colocación valía para dos. Ahora el sitio que ocupa
        // una figura es el mismo se ponga la que se ponga, que es lo que
        // permite medir los huecos de la pared una vez y no por figura.
        aspectRatio: "1 / 1",
        // La tinta del sistema salvo que se pida otra cosa.
        background: color ?? "var(--foreground)",
        WebkitMaskImage: `url(/sobre-mi/recursos/trazo-${f.n}.svg)`,
        maskImage: `url(/sobre-mi/recursos/trazo-${f.n}.svg)`,
        WebkitMaskSize: `${(f.escala * 100).toFixed(1)}% auto`,
        maskSize: `${(f.escala * 100).toFixed(1)}% auto`,
        ["--fg-reposo" as string]: `${f.giro ?? 0}deg`,
        ...style,
      }}
    />
  );
}
