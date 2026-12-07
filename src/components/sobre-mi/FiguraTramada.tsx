"use client";

import { useEffect, useRef, useState } from "react";
import "./FiguraTramada.css";

// LA FIGURA, DIBUJADA A PUNTOS.
//
// La foto de la portada no se enseña tal cual: se reduce a una rejilla de
// puntos de un solo color, como la pantalla de un teléfono de los de antes.
// La escala de grises la hace la TRAMA ORDENADA —cuántos puntos encendidos
// hay en un trozo—, no el color de cada punto, que solo puede estar o no
// estar. Es la misma técnica del periódico, y es lo que hace que una imagen
// de dos colores siga teniendo sombras.
//
// Y la trama no está quieta. El umbral se mueve muy despacio, así que los
// puntos del borde de cada sombra parpadean como los de una pantalla que se
// refresca. Al acercar el cursor, la rejilla se abre a su alrededor y vuelve
// a su sitio al retirarlo.

// LA TRAMA SE MIDE EN COLUMNAS, NO EN PÍXELES. Lo que hace que se reconozca
// una cara no es lo grande que sea cada punto sino cuántos caben de lado a
// lado: con una celda fija de cuatro píxeles la figura se lee en un portátil
// y en un móvil se convierte en una mancha, porque ahí mide la mitad y le
// tocan la mitad de puntos. Fijando las columnas, el dibujo es el mismo en
// todas partes y lo que cambia es el tamaño del punto.
const COLUMNAS = 200;
// Con topes, que es lo que evita los dos extremos: puntos de un píxel en una
// pantalla pequeña —ruido— y cuadrados enormes en un monitor grande.
const CELDA_MIN = 2.2;
const CELDA_MAX = 4.4;
// Lo que ocupa el punto dentro de su celda. El resto es el aire que deja ver
// que la imagen está hecha de piezas sueltas.
const RELLENO = 0.78;

// El alcance del cursor y cuánto abre la trama en el centro, los dos en
// píxeles. El alcance es generoso a propósito: un radio corto se lee como un
// agujero y lo que se busca es que la imagen respire al pasar por encima.
// DÓNDE SE PARTE EN DOS LA FOTO Y CON CUÁNTA DUREZA. A dos colores no hay
// medios tonos: lo que decide si un trozo sale oscuro o claro es dónde se
// pone la raya. Esta foto es casi toda blanco —la camiseta, el fondo— con una
// mancha muy oscura, así que la raya va por debajo del medio, a la altura de
// la piel, y se estira el contraste para que dentro de la mancha quede algo
// de dibujo en vez de un borrón.
const CENTRO = 0.6;
const CONTRASTE = 1.35;

const RADIO = 108;
const EMPUJE = 30;

// Cuánto se acerca cada fotograma el empuje a donde tiene que estar. Es lo
// que hace que al salir el cursor la trama no vuelva de golpe: va por
// aproximaciones, así que frena sola al llegar.
const ACERCAMIENTO = 0.12;

// LOS FOTOGRAMAS POR SEGUNDO, A PROPÓSITO POCOS. Una pantalla de matriz de
// puntos no iba a sesenta, y el parpadeo de la trama se lee mejor a tirones
// que fluido. De paso, esta pieza comparte máquina con el fondo animado.
const FPS = 24;

// La matriz de Bayer de 8 × 8: el orden en que se van encendiendo los puntos
// dentro de cada cuadrícula. Es la tabla de siempre, normalizada de 0 a 1.
const BAYER = [
  0, 32, 8, 40, 2, 34, 10, 42,
  48, 16, 56, 24, 50, 18, 58, 26,
  12, 44, 4, 36, 14, 46, 6, 38,
  60, 28, 52, 20, 62, 30, 54, 22,
  3, 35, 11, 43, 1, 33, 9, 41,
  51, 19, 59, 27, 49, 17, 57, 25,
  15, 47, 7, 39, 13, 45, 5, 37,
  63, 31, 55, 23, 61, 29, 53, 21,
].map((v) => (v + 0.5) / 64);

// Un número suelto y siempre el mismo para cada punto, que es lo que hace que
// la trama se abra de forma desigual en vez de en un círculo perfecto.
function azarFijo(c: number, r: number) {
  const n = Math.sin(c * 127.1 + r * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

type Props = {
  src: string;
  alt: string;
  ancho: number;
  alto: number;
  className?: string;
};

export default function FiguraTramada({ src, alt, ancho, alto, className }: Props) {
  const lienzo = useRef<HTMLCanvasElement>(null);
  const caja = useRef<HTMLSpanElement>(null);
  // Hasta que la trama no está pintada se enseña la foto: si la máquina no
  // puede con el lienzo, o tarda, lo que hay es la imagen de siempre y no un
  // hueco.
  const [tramada, setTramada] = useState(false);

  useEffect(() => {
    const canvas = lienzo.current;
    const envoltorio = caja.current;
    if (!canvas || !envoltorio) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // ── La imagen, reducida a rejilla ──
    // El navegador hace la media de cada trozo al encogerla, que es
    // exactamente lo que hace falta: un valor de luz y uno de opacidad por
    // punto. La foto viene recortada, así que lo transparente no se pinta.
    let cols = 0;
    let filas = 0;
    let luz = new Float32Array(0);
    let alfa = new Float32Array(0);
    let anchoCss = 0;
    let altoCss = 0;
    let celda = CELDA_MAX;
    let punto = celda * RELLENO;
    let listo = false;

    const imagen = new Image();
    imagen.decoding = "async";

    const rejilla = () => {
      const r = envoltorio.getBoundingClientRect();
      if (!r.width || !imagen.naturalWidth) return;
      anchoCss = r.width;
      altoCss = r.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(anchoCss * dpr);
      canvas.height = Math.round(altoCss * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      celda = Math.min(CELDA_MAX, Math.max(CELDA_MIN, anchoCss / COLUMNAS));
      punto = celda * RELLENO;
      cols = Math.max(1, Math.ceil(anchoCss / celda));
      filas = Math.max(1, Math.ceil(altoCss / celda));
      const chico = document.createElement("canvas");
      chico.width = cols;
      chico.height = filas;
      const cc = chico.getContext("2d", { willReadFrequently: true });
      if (!cc) return;
      cc.drawImage(imagen, 0, 0, cols, filas);
      const d = cc.getImageData(0, 0, cols, filas).data;
      luz = new Float32Array(cols * filas);
      alfa = new Float32Array(cols * filas);
      for (let i = 0; i < cols * filas; i++) {
        const p = i * 4;
        // Luz percibida, no media de canales: el ojo ve el verde mucho más
        // que el azul, y con la media una camiseta azul oscuro y una roja
        // del mismo valor salían iguales.
        luz[i] = (0.2126 * d[p] + 0.7152 * d[p + 1] + 0.0722 * d[p + 2]) / 255;
        alfa[i] = d[p + 3] / 255;
      }
      listo = true;
    };

    // ── El color, del tema ──
    // La tinta es la del texto y el papel el del sitio. En tema oscuro el
    // papel es casi negro, así que la figura se dibuja al revés: los puntos
    // van donde la foto tiene luz, no donde tiene sombra. Sin esto, en
    // oscuro la cara salía en negativo.
    let tinta = "#1C1A16";
    let invertir = false;
    const leerColores = () => {
      tinta = getComputedStyle(canvas).color;
      const fondo = getComputedStyle(document.body).backgroundColor;
      const m = fondo.match(/\d+(\.\d+)?/g);
      if (!m) return;
      const l = (0.2126 * +m[0] + 0.7152 * +m[1] + 0.0722 * +m[2]) / 255;
      invertir = l < 0.5;
    };
    leerColores();
    const vigiaTema = new MutationObserver(leerColores);
    vigiaTema.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    // ── El cursor ──
    // Se guarda a dónde apunta y con cuánta fuerza, y la fuerza sube y baja
    // sola. El dedo no entra: en un teléfono no hay «pasar por encima», y lo
    // que haría sería abrir la trama en cuanto alguien toca la pantalla para
    // bajar.
    const raton = { x: 0, y: 0, destino: 0, fuerza: 0 };
    const alMover = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const r = canvas.getBoundingClientRect();
      raton.x = e.clientX - r.left;
      raton.y = e.clientY - r.top;
      raton.destino = 1;
    };
    const alSalir = () => {
      raton.destino = 0;
    };
    if (!quieto) {
      envoltorio.addEventListener("pointermove", alMover);
      envoltorio.addEventListener("pointerleave", alSalir);
    }

    // ── Pintar ──
    let raf = 0;
    let ultimo = 0;
    let aLaVista = true;
    const io = new IntersectionObserver(([e]) => (aLaVista = e.isIntersecting), { threshold: 0 });
    io.observe(envoltorio);

    const pintar = (ahora: number) => {
      raf = requestAnimationFrame(pintar);
      if (!listo || !aLaVista) return;
      // La trama solo se repinta si hay algo que contar: el parpadeo, el
      // cursor o la vuelta a su sitio. Quieta y sin cursor, no gasta nada.
      const moviendose = !quieto || raton.fuerza > 0.002 || raton.destino > 0;
      if (!moviendose && ultimo) return;
      if (ahora - ultimo < 1000 / FPS) return;
      ultimo = ahora;

      raton.fuerza += (raton.destino - raton.fuerza) * ACERCAMIENTO;
      const t = quieto ? 0 : ahora / 1000;

      ctx.clearRect(0, 0, anchoCss, altoCss);
      ctx.fillStyle = tinta;

      const fuerza = raton.fuerza;
      const conCursor = fuerza > 0.002;

      for (let r = 0; r < filas; r++) {
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c;
          const a = alfa[i];
          if (a < 0.28) continue;

          // EL DESVANECIDO DE ABAJO, HECHO CON LA TRAMA Y NO CON UNA MÁSCARA.
          // El recorte termina en un corte recto y flotando en el papel eso
          // se lee como un error. Aclarando el último quinto, los puntos se
          // van quedando sueltos y la figura se deshace en la hoja, que es
          // lo que hacía antes el degradado de la máscara. Con transparencia
          // no se puede: un punto a medio gas ya no es de un solo color.
          const y = r / filas;
          const difumina = y > 0.8 ? (y - 0.8) / 0.2 : 0;

          // EL CONTRASTE, ESTIRADO ALREDEDOR DE LA PIEL. Ver CENTRO y CONTRASTE.
          let v = invertir ? 1 - luz[i] : luz[i];
          v = (v - CENTRO) * CONTRASTE + 0.5;
          v = v + difumina + (1 - a) * 0.7;

          // El umbral se mueve despacio y por franjas diagonales: es lo que
          // hace que la trama tiemble como una pantalla vieja en vez de
          // quedarse clavada.
          const temblor = quieto ? 0 : Math.sin(t * 1.6 + (c + r) * 0.22) * 0.045;
          if (v + temblor > BAYER[(r & 7) * 8 + (c & 7)]) continue;

          let x = c * celda;
          let yy = r * celda;
          let lado = punto;

          if (conCursor) {
            const dx = x + celda / 2 - raton.x;
            const dy = yy + celda / 2 - raton.y;
            const d2 = dx * dx + dy * dy;
            if (d2 < RADIO * RADIO) {
              const d = Math.sqrt(d2) || 0.001;
              // Campana: todo lo que sale va a más cuanto más cerca del
              // centro, y se apaga suavemente en el borde del alcance.
              const cerca = Math.exp(-(d2 / (RADIO * RADIO)) * 2.6);
              // Cada punto se abre un poco más o un poco menos que su vecino
              // y no en línea recta, que es lo que hace que parezca que la
              // trama se despeina en vez de estirarse.
              const desvio = (azarFijo(c, r) - 0.5) * 0.9;
              const ang = Math.atan2(dy, dx) + desvio * cerca;
              const empuje = EMPUJE * cerca * fuerza * (0.6 + azarFijo(r, c) * 0.8);
              x += Math.cos(ang) * empuje;
              yy += Math.sin(ang) * empuje;
              lado += cerca * fuerza * celda * 0.55;
            }
          }

          ctx.fillRect(x, yy, lado, lado);
        }
      }
    };

    const arrancar = () => {
      rejilla();
      if (!listo) return;
      setTramada(true);
      raf = requestAnimationFrame(pintar);
    };

    if (imagen.complete && imagen.naturalWidth) arrancar();
    else imagen.onload = arrancar;
    imagen.src = src;

    const ro = new ResizeObserver(() => {
      rejilla();
      ultimo = 0;
    });
    ro.observe(envoltorio);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      vigiaTema.disconnect();
      envoltorio.removeEventListener("pointermove", alMover);
      envoltorio.removeEventListener("pointerleave", alSalir);
    };
  }, [src]);

  return (
    <span className={`figura-tramada${className ? ` ${className}` : ""}`} ref={caja}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} width={ancho} height={alto} data-oculta={tramada ? "" : undefined} />
      <canvas ref={lienzo} role="img" aria-label={alt} />
    </span>
  );
}
