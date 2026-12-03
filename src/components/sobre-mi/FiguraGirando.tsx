"use client";

import { useEffect, useRef } from "react";
import { FIGURAS } from "./figuras";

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

    // En estrecho, la figura solo GIRA. Arrimarse al centro y crecer son
    // movimientos pensados para una pantalla ancha, donde sobra sitio a los
    // lados; a 375 px lo que hacen es salirse por el borde y abrir barra
    // horizontal. Es la misma frontera que usa el deslizamiento de las
    // rejillas, para que todo el movimiento de la página se apague a la vez.
    const estrecho = window.matchMedia("(max-width: 700px)").matches;

    let raf = 0;
    let pendiente = false;
    // Lo que la figura lleva movido en horizontal. Hace falta recordarlo para
    // poder descontarlo al medir; ver más abajo.
    let desvio = 0;

    const pintar = () => {
      pendiente = false;
      const r = el.getBoundingClientRect();
      // 0 cuando la figura entra por abajo, 1 cuando sale por arriba.
      const avance = 1 - (r.top + r.height / 2) / window.innerHeight;
      el.style.setProperty("--fg-giro", `${avance * vueltas * 360}deg`);

      if (estrecho || (!acercar && !escala)) return;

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
      if (acercar) {
        // Hacia dónde está el centro de la pantalla desde ella. No se le pasa
        // como dato porque ella ya sabe dónde está.
        //
        // Y SE MIDE DESCONTANDO LO QUE YA SE HA MOVIDO. El rectángulo que da
        // el navegador viene con el desplazamiento aplicado, así que una
        // figura que empieza cerca del centro lo cruzaba al moverse, el lado
        // cambiaba de signo, volvía atrás, lo cruzaba otra vez... y acababa
        // vibrando. Restando el desvío se decide siempre desde su sitio.
        const centroQuieto = r.left + r.width / 2 - desvio;
        const hacia = Math.sign(window.innerWidth / 2 - centroQuieto) || 1;
        desvio = centrado * acercar * hacia;
        el.style.setProperty("--fg-x", `${desvio.toFixed(1)}px`);
      }
      if (escala) {
        el.style.setProperty("--fg-escala", `${(1 + centrado * escala).toFixed(3)}`);
      }
    };

    const alMover = () => {
      // Un solo cálculo por fotograma. El scroll dispara muchos más eventos que
      // fotogramas tiene la pantalla, y hacer la cuenta en todos ellos es
      // trabajo que nadie llega a ver.
      if (pendiente) return;
      pendiente = true;
      raf = requestAnimationFrame(pintar);
    };

    pintar();
    window.addEventListener("scroll", alMover, { passive: true });
    window.addEventListener("resize", alMover);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", alMover);
      window.removeEventListener("resize", alMover);
    };
  }, [vueltas, acercar, escala]);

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
