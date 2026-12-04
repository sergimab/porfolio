"use client";

import { useEffect } from "react";

// QUE LA PÁGINA NO SE PARE EN SECO.
//
// La rueda del ratón mueve la página de golpe: cada muesca es un salto de cien
// y pico píxeles que empieza y acaba en el mismo fotograma. Con una página
// quieta eso ni se nota, pero esta va llena de cosas que responden al scroll
// —las figuras que giran, las piezas que se descuelgan, el fondo— y todas ellas
// saltan con él. Lo que se ve no es un movimiento, son fotos sueltas.
//
// Aquí la rueda deja de mover la página y pasa a mover un OBJETIVO. La página
// va detrás, acercándose un tanto por ciento en cada fotograma, y llega un poco
// después de que la mano haya parado. Eso es todo lo que hace que un scroll se
// sienta blando.
//
// SE MUEVE EL SCROLL DE VERDAD, no una capa por debajo. Hay otra manera de
// hacer esto, que es dejar la página clavada y desplazar su contenido con un
// `transform`, y es la que usan casi todas las librerías. Aquí no vale: el
// navegador dejaría de saber por dónde va la página, y con ello se caen las
// tres cosas que ya la mueven —`animation-timeline: view()`, el observador que
// revela las piezas y el paralaje—, que leen la posición real. Escribiendo
// `scrollTo` cada fotograma, todas siguen funcionando sin enterarse.

// Cuánto se acerca la página a su objetivo en un fotograma de 60 por segundo.
// Más bajo es más blando y más tarde llega. En 0,11 la página acaba de
// colocarse unos tres cuartos de segundo después de soltar la rueda, que es
// donde deja de leerse como retraso y se lee como peso.
const ACERCAMIENTO = 0.11;

// Por debajo de medio píxel ya no hay nada que ver, y seguir pidiendo
// fotogramas para repartir esa mitad es tener la página despierta sin motivo.
const SE_DA_POR_LLEGADO = 0.5;

// UNA RUEDA PUEDE VENIR EN TRES UNIDADES. La mayoría manda píxeles, pero
// algunos ratones en Firefox mandan LÍNEAS y alguna rueda vieja manda PANTALLAS.
// Sin traducir, una muesca de línea movería la página tres píxeles.
const ALTO_DE_LINEA = 16;

export default function ScrollSuave() {
  useEffect(() => {
    // QUIEN PIDE MENOS MOVIMIENTO SE QUEDA CON EL SCROLL DE SIEMPRE. Este es
    // justo el tipo de efecto que marea a quien lo pide apagado: la página
    // sigue moviéndose cuando la mano ya ha parado.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Y EL TÁCTIL TAMPOCO. En un teléfono el dedo ya trae su propia inercia,
    // hecha por el sistema y corriendo fuera del hilo principal. Ponerle esto
    // encima no lo suaviza, lo empeora: se pelean dos movimientos, se pierde el
    // rebote de los extremos y el scroll pasa a depender de que nos dé tiempo a
    // pintar, que es de donde salen los trompicones. Un ratón conectado a un
    // teléfono es raro; un dedo en un portátil táctil, no, y por eso la
    // pregunta es si el apuntador FINO es el principal.
    if (!window.matchMedia("(pointer: fine)").matches) return;

    let objetivo = window.scrollY;
    let actual = objetivo;
    let corriendo = false;
    let ultimoInstante = 0;

    // Si un elemento es de los que se desplazan por dentro, se apunta aquí y no
    // se vuelve a preguntar. La rueda dispara decenas de veces por segundo y
    // `getComputedStyle` obliga al navegador a rehacer los estilos; preguntarlo
    // en cada subida por el árbol es gastar en averiguar algo que no cambia.
    const esCaja = new WeakMap<HTMLElement, boolean>();

    const sePuedeDesplazarDentro = (desde: EventTarget | null, delta: number) => {
      let el = desde instanceof HTMLElement ? desde : null;
      while (el && el !== document.body && el !== document.documentElement) {
        let caja = esCaja.get(el);
        if (caja === undefined) {
          const ov = getComputedStyle(el).overflowY;
          caja = ov === "auto" || ov === "scroll";
          esCaja.set(el, caja);
        }
        // Que sea una caja no basta: tiene que poder moverse HACIA DONDE VA LA
        // RUEDA. Una lista ya tocando su fondo no se come el gesto, lo pasa a
        // la página, y es lo que hace que seguir bajando dentro de un popup
        // acabe bajando la página entera.
        if (caja && el.scrollHeight > el.clientHeight + 1) {
          const puedeSubir = el.scrollTop > 1;
          const puedeBajar = el.scrollTop < el.scrollHeight - el.clientHeight - 1;
          if ((delta < 0 && puedeSubir) || (delta > 0 && puedeBajar)) return true;
        }
        el = el.parentElement;
      }
      return false;
    };

    const tope = () =>
      Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    const paso = (instante: number) => {
      // EL ACERCAMIENTO SE AJUSTA AL TIEMPO QUE HA PASADO, no al fotograma. Un
      // número fijo por fotograma da un scroll que corre el doble en una
      // pantalla de 120 Hz que en una de 60, y entonces lo blando depende del
      // monitor. Esta es la misma curva medida en segundos.
      const dt = ultimoInstante ? Math.min(instante - ultimoInstante, 64) : 16.7;
      ultimoInstante = instante;
      const k = 1 - Math.pow(1 - ACERCAMIENTO, dt / 16.7);

      actual += (objetivo - actual) * k;

      if (Math.abs(objetivo - actual) < SE_DA_POR_LLEGADO) {
        actual = objetivo;
        corriendo = false;
        ultimoInstante = 0;
      }

      // `instant` a propósito: si alguna vez se pone `scroll-behavior: smooth`
      // en la hoja de estilos, un `scrollTo` sin decir nada se volvería suave
      // por su cuenta y habría dos suavizados peleándose, uno encima del otro.
      window.scrollTo({ top: actual, behavior: "instant" as ScrollBehavior });

      if (corriendo) requestAnimationFrame(paso);
    };

    const alGirar = (e: WheelEvent) => {
      // La rueda con control es ampliar la página, no bajar.
      if (e.ctrlKey || e.metaKey) return;
      if (e.defaultPrevented) return;
      // Un gesto de lado es de un carrusel, no de la página.
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;

      const delta =
        e.deltaMode === 1
          ? e.deltaY * ALTO_DE_LINEA
          : e.deltaMode === 2
            ? e.deltaY * window.innerHeight
            : e.deltaY;
      if (!delta) return;

      const maximo = tope();
      if (maximo <= 0) return;
      if (sePuedeDesplazarDentro(e.target, delta)) return;

      e.preventDefault();

      // El objetivo se mide desde donde ya íbamos, no desde donde está la
      // página. Tomándolo de la página, cada muesca nueva daría media vuelta
      // atrás —la página todavía va por la mitad del camino anterior— y girar
      // deprisa adelantaría menos que girar despacio.
      objetivo = Math.max(0, Math.min(maximo, objetivo + delta));

      if (!corriendo) {
        corriendo = true;
        ultimoInstante = 0;
        requestAnimationFrame(paso);
      }
    };

    // LA PÁGINA TAMBIÉN SE MUEVE SIN NOSOTROS: la barra de desplazamiento, las
    // flechas del teclado, un `scrollIntoView` al abrir un panel, o el salto
    // que da el navegador al volver atrás. Si no nos enteramos, el objetivo se
    // queda en el sitio viejo y la rueda siguiente devolvería la página de un
    // tirón a donde estaba. Mientras no estemos animando, el objetivo es
    // simplemente donde esté la página.
    const alDesplazar = () => {
      if (corriendo) return;
      objetivo = window.scrollY;
      actual = objetivo;
    };

    window.addEventListener("wheel", alGirar, { passive: false });
    window.addEventListener("scroll", alDesplazar, { passive: true });
    return () => {
      corriendo = false;
      window.removeEventListener("wheel", alGirar);
      window.removeEventListener("scroll", alDesplazar);
    };
  }, []);

  return null;
}
