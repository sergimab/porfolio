"use client";

import { useEffect, useRef, useState } from "react";
import "./FiguraTramada.css";

// LA FIGURA, DIBUJADA A PUNTOS.
//
// La foto de la portada no se enseña tal cual: se reduce a una rejilla de
// puntos sueltos, cada uno con el color medio del trozo que le toca. Entre
// punto y punto queda aire, y es ese aire el que hace que se vea que la
// imagen está hecha de piezas en vez de parecer una foto borrosa.
//
// Y la rejilla no está quieta. Un puñado de puntos se apaga y se enciende
// continuamente, como los de una pantalla que se refresca, y abajo se van
// quedando sueltos hasta que la figura se deshace en la hoja. Al pasar el
// cursor por encima, los puntos se van con él hacia donde lo mueves y vuelven
// solos a su sitio al retirarlo.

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
// que la imagen está hecha de piezas sueltas. A color hay que apretarlo más
// que a una tinta: con mucho aire se cuela el papel entre punto y punto y la
// foto no parece pixelada, parece desteñida. Pero tampoco hasta taparlo: la
// rejilla tiene que seguir viéndose, y con la casilla grande medio píxel de
// separación no se ve.
const RELLENO = 0.84;

// A partir de qué opacidad se considera que un punto es parte de la figura.
// La foto viene recortada y el borde no es limpio: tiene un par de píxeles
// de transición, y sin este corte la silueta sale rodeada de sucio.
const RECORTE = 0.28;

// El alcance del cursor y cuánto se arrastra la trama, los dos en píxeles.
//
// LAS DOS COSAS SON INDEPENDIENTES Y CONVIENE NO CONFUNDIRLAS. El alcance es
// a cuántos puntos llega la mano; el empujón, cuánto se los lleva. Subiendo
// el alcance para alargar la estela se consigue otra cosa muy distinta: que
// la trama se mueva cuando el cursor todavía está lejos de ella, y entonces
// la imagen parece que se asusta antes de que la toques. La estela se alarga
// con el empujón, no con el alcance.
const RADIO = 120;
const EMPUJE = 115;

// LA TRAMA SE ARRASTRA HACIA DONDE VA EL CURSOR, NO SE APARTA DE ÉL. Antes
// cada punto huía en línea recta desde el ratón, y eso tiene un efecto que no
// se quiere: alrededor del cursor todos los puntos se van al mismo tiempo en
// direcciones opuestas y abren una burbuja vacía con la figura rota por dentro.
//
// Moviéndose todos en el MISMO sentido —el del gesto— no se abre nada: el
// trozo de trama que pilla el cursor se corre entero, como si lo peinaras, y
// se deshilacha solo en el borde del alcance, que es donde la fuerza se va
// apagando. Si vas de derecha a izquierda, los puntos se van contigo a la
// izquierda.
//
// Cuánto se arrastra depende de lo deprisa que vayas, y por eso hace falta un
// suelo: con el cursor quieto encima no habría movimiento ninguno y el color
// —que entra por donde la trama se mueve— no llegaría a asomar nunca.
const ARRASTRE_QUIETO = 0.26;
// A qué velocidad, en píxeles por fotograma, el arrastre ya va a tope.
const VELOCIDAD_PLENA = 26;
// La velocidad se mide suavizada y no fotograma a fotograma: el pulso de la
// mano la hace dar bandazos, y cada bandazo tiraría de la trama hacia otro
// lado.
const SUAVE_VELOCIDAD = 0.3;

// EL BORDE DEL ALCANCE, DESIGUAL Y EN MOVIMIENTO. Un radio igual para todos
// los puntos dibuja un círculo perfecto alrededor del cursor, y un círculo
// perfecto no parece que la imagen respire: parece un agujero recortado.
// Cada punto tiene su propio alcance, entre poco más de la mitad y poco más
// del radio, y encima ondula muy despacio.
const BORDE_AZAR = 0.62;
const BORDE_ONDA = 0.16;

// IR ES MÁS RÁPIDO QUE VOLVER, PERO NI UNA COSA NI LA OTRA DE GOLPE. La
// fuerza del cursor —que no es el movimiento de los puntos, sino si hay
// alguien encima o no— sube entera en un fotograma, porque ahí sí hace falta
// que la imagen conteste al momento.
//
// Lo que ya no va de golpe es el punto. Salía disparado de su casilla en un
// fotograma, y a treinta por segundo eso no es un movimiento: es un salto. Ir
// en varios pasos es lo que hace que la trama se estire en vez de aparecer ya
// estirada, y de paso es lo que deja ver el recorrido.
//
// La vuelta sigue siendo más lenta que la ida, y el paso de vuelta de cada
// punto es distinto: así unos llegan antes que otros y el conjunto se recoge
// como una tela y no como un bloque.
const ACERCAMIENTO_ENTRA = 1;
const ACERCAMIENTO_SALE = 0.08;
const PASO_IDA = 0.3;
const PASO_MIN = 0.07;
const PASO_AZAR = 0.09;

// LOS FOTOGRAMAS POR SEGUNDO, A PROPÓSITO POCOS. Una pantalla de matriz de
// puntos no iba a sesenta, y el parpadeo de la trama se lee mejor a tirones
// que fluido. De paso, esta pieza comparte máquina con el fondo animado.
// Treinta es el suelo: por debajo, el ir y venir del cursor se ve a saltos.
const FPS = 30;

// La matriz de Bayer de 8 × 8: el orden en que se van apagando los puntos
// dentro de cada cuadrícula de ocho por ocho. Es la tabla de siempre,
// normalizada de 0 a 1, y es la que reparte los huecos del desvanecido y del
// parpadeo en vez de dejarlos caer donde quieran, que se vería como ruido.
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
  /** La misma foto sin desaturar, del mismo tamaño y con el mismo recorte:
   *  es la que asoma por donde pasa el cursor. Sin ella todo se queda como
   *  está, en blanco y negro. */
  srcColor?: string;
  alt: string;
  ancho: number;
  alto: number;
  className?: string;
};

export default function FiguraTramada({ src, srcColor, alt, ancho, alto, className }: Props) {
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
    // exactamente lo que hace falta: un color y una opacidad por punto. La
    // foto viene recortada, así que lo transparente no se pinta.
    let cols = 0;
    let filas = 0;
    // El color de cada punto se guarda ya escrito, no en números. Es el mismo
    // en todos los fotogramas y montar treinta mil cadenas por fotograma solo
    // para tirarlas se nota en el reloj.
    let tono: string[] = [];
    // Y el mismo punto en la foto a color, que es lo que se enseña por donde
    // va el cursor. Ver srcColor.
    let tonoColor: string[] = [];
    let alfa = new Float32Array(0);
    // Dónde está ahora mismo cada punto respecto a su casilla. No se calcula
    // de cero en cada fotograma: se guarda y se va acercando a donde debería
    // estar, que es lo que le da la inercia.
    let despX = new Float32Array(0);
    let despY = new Float32Array(0);
    let anchoCss = 0;
    let altoCss = 0;
    let celda = CELDA_MAX;
    let punto = celda * RELLENO;
    let listo = false;

    const imagen = new Image();
    imagen.decoding = "async";

    // La de color se carga aparte y puede no llegar nunca: si falla o si no
    // se ha pedido, la figura se queda en blanco y negro y el cursor sigue
    // abriendo la trama igual.
    //
    // Y NO SE PIDE DONDE NO HAY CURSOR. En un teléfono el color no se enseña
    // nunca, así que bajarla serían casi doscientos kilos de nada. Se mira si
    // el aparato tiene un puntero fino que pueda posarse encima, no el ancho
    // de la pantalla: hay tabletas anchas sin ratón y portátiles estrechos
    // con él.
    const conRaton = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const imagenColor = srcColor && conRaton && !quieto ? new Image() : null;
    let hayColor = false;
    if (imagenColor) imagenColor.decoding = "async";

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
      tono = new Array(cols * filas);
      alfa = new Float32Array(cols * filas);
      despX = new Float32Array(cols * filas);
      despY = new Float32Array(cols * filas);
      for (let i = 0; i < cols * filas; i++) {
        const p = i * 4;
        const a = d[p + 3] / 255;
        alfa[i] = a;
        // Los puntos de fuera de la figura ni se guardan: son más de la mitad
        // de la rejilla y no se pintan nunca.
        if (a < RECORTE) continue;
        tono[i] = `rgb(${d[p]},${d[p + 1]},${d[p + 2]})`;
      }

      // Y la misma operación con la foto a color, en el mismo lienzo pequeño
      // y con la misma rejilla: las dos fotos tienen el mismo recorte y el
      // mismo tamaño, así que cada punto cae en el mismo sitio en las dos.
      hayColor = false;
      if (imagenColor?.naturalWidth) {
        cc.clearRect(0, 0, cols, filas);
        cc.drawImage(imagenColor, 0, 0, cols, filas);
        const dc = cc.getImageData(0, 0, cols, filas).data;
        tonoColor = new Array(cols * filas);
        for (let i = 0; i < cols * filas; i++) {
          if (alfa[i] < RECORTE) continue;
          const p = i * 4;
          tonoColor[i] = `rgb(${dc[p]},${dc[p + 1]},${dc[p + 2]})`;
        }
        hayColor = true;
      }

      listo = true;
    };

    // ── El cursor, y el dedo ──
    // Se guarda a dónde apunta y con cuánta fuerza, y la fuerza sube y baja
    // sola.
    //
    // EL DEDO TAMBIÉN ABRE LA TRAMA, pero solo mientras se arrastra por
    // encima: al levantarlo la trama se recoge igual que cuando el ratón se
    // va. No se corta el gesto —nada de `preventDefault`— porque ese mismo
    // arrastre es con el que se baja la página, y quitárselo dejaría el
    // retrato como una trampa en medio del recorrido. Quien pasa de largo
    // deja un rastro de puntos abiertos y sigue bajando; quien se para a
    // jugar, juega.
    //
    // `x` e `y` son a dónde apunta de verdad; `sx` y `sy`, a dónde cree la
    // trama que apunta, que va un poco por detrás. Sin ese retraso, al mover
    // el ratón rápido el hueco da saltos de un sitio a otro.
    //
    // `ax` y `ay` son dónde estaba el cursor en el fotograma anterior, y de
    // ahí sale la velocidad: `vx` y `vy`, en píxeles por fotograma y
    // suavizadas. Esa es la dirección hacia la que se arrastra la trama.
    const raton = {
      x: 0, y: 0, sx: 0, sy: 0,
      ax: 0, ay: 0, vx: 0, vy: 0,
      // La última dirección buena, guardada. Parado no hay velocidad de la que
      // sacarla, y sin esto la trama se enderezaría sola en cuanto dejas de
      // mover la mano.
      dirX: 1, dirY: 0,
      puesto: false, destino: 0, fuerza: 0,
    };
    const alMover = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      raton.x = e.clientX - r.left;
      raton.y = e.clientY - r.top;
      if (!raton.puesto) {
        raton.sx = raton.x;
        raton.sy = raton.y;
        raton.ax = raton.x;
        raton.ay = raton.y;
        raton.vx = 0;
        raton.vy = 0;
        raton.puesto = true;
      }
      raton.destino = 1;
    };
    const alSalir = () => {
      raton.destino = 0;
      // Al volver a entrar, el punto de apoyo se pone donde esté el cursor en
      // vez de venir arrastrándose desde donde salió.
      raton.puesto = false;
    };
    if (!quieto) {
      // En pasivo: estos oyentes no cortan el gesto, y decírselo al navegador
      // le deja mover la página sin esperar a ver qué hacemos.
      envoltorio.addEventListener("pointermove", alMover, { passive: true });
      envoltorio.addEventListener("pointerleave", alSalir);
      // Al levantar el dedo no hay «salir»: el puntero deja de existir donde
      // estaba, así que hay que recoger la trama a mano. `pointercancel` es
      // lo que llega cuando el navegador se queda el gesto para desplazar.
      envoltorio.addEventListener("pointerup", alSalir);
      envoltorio.addEventListener("pointercancel", alSalir);
    }

    // ── Pintar ──
    let raf = 0;
    let ultimo = 0;
    let asentando = 0;
    let aLaVista = true;
    const io = new IntersectionObserver(([e]) => (aLaVista = e.isIntersecting), { threshold: 0 });
    io.observe(envoltorio);

    const pintar = (ahora: number) => {
      raf = requestAnimationFrame(pintar);
      if (!listo || !aLaVista) return;
      // La trama solo se repinta si hay algo que contar: el parpadeo, el
      // cursor o la vuelta a su sitio. Quieta y sin cursor, no gasta nada.
      const moviendose = !quieto || raton.fuerza > 0.002 || raton.destino > 0 || asentando > 0;
      if (!moviendose && ultimo) return;
      if (ahora - ultimo < 1000 / FPS) return;
      ultimo = ahora;

      raton.fuerza +=
        (raton.destino - raton.fuerza) *
        (raton.destino > raton.fuerza ? ACERCAMIENTO_ENTRA : ACERCAMIENTO_SALE);
      // El punto de apoyo persigue al cursor de cerca. Suavizarlo mucho era
      // otra forma de llegar tarde: con el ratón en marcha, el hueco se
      // quedaba un palmo por detrás de la punta de la flecha.
      raton.sx += (raton.x - raton.sx) * 0.45;
      raton.sy += (raton.y - raton.sy) * 0.45;

      // LA VELOCIDAD, MEDIDA ENTRE FOTOGRAMAS Y NO ENTRE AVISOS DEL RATÓN. El
      // navegador manda muchos más avisos que fotogramas pintamos, y a veces
      // los manda de golpe: contando de uno a otro saldrían velocidades que no
      // se corresponden con nada. Entre fotograma y fotograma el reparto es
      // parejo, porque el bucle va a paso fijo.
      raton.vx += (raton.x - raton.ax - raton.vx) * SUAVE_VELOCIDAD;
      raton.vy += (raton.y - raton.ay - raton.vy) * SUAVE_VELOCIDAD;
      raton.ax = raton.x;
      raton.ay = raton.y;
      const velocidad = Math.hypot(raton.vx, raton.vy);
      // Por debajo de medio píxel por fotograma es la mano temblando, no un
      // gesto: ahí no se cambia la dirección, se conserva la última.
      if (velocidad > 0.5) {
        raton.dirX = raton.vx / velocidad;
        raton.dirY = raton.vy / velocidad;
      }
      // Cuánto se arrastra, de cero a uno, con su suelo para el cursor quieto.
      const arrastre =
        ARRASTRE_QUIETO +
        (1 - ARRASTRE_QUIETO) * Math.min(1, velocidad / VELOCIDAD_PLENA);

      const t = quieto ? 0 : ahora / 1000;

      ctx.clearRect(0, 0, anchoCss, altoCss);

      const fuerza = raton.fuerza;
      // Mientras quede algún punto fuera de su casilla hay que seguir
      // moviéndolos, aunque el cursor ya se haya ido: la vuelta va por detrás
      // de la fuerza y si se cortara aquí, se quedarían colgados a medias.
      const conCursor = fuerza > 0.002 || asentando > 0;
      asentando = fuerza > 0.002 ? 90 : Math.max(0, asentando - 1);

      for (let r = 0; r < filas; r++) {
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c;
          const a = alfa[i];
          if (a < RECORTE) continue;

          // EL EMPUJÓN DEL CURSOR SE CALCULA ANTES DE DECIDIR SI EL PUNTO SE
          // PINTA. Con la trama temblando, un punto se enciende y se apaga
          // cada pocos fotogramas; si solo se moviesen los encendidos, al
          // volver lo harían desde donde los dejamos hace rato y se verían
          // los saltos. Así todos siguen el mismo recorrido, se vean o no.
          if (conCursor) {
            const cx = c * celda + celda / 2;
            const cy = r * celda + celda / 2;
            const dx = cx - raton.sx;
            const dy = cy - raton.sy;
            const d2 = dx * dx + dy * dy;

            let objX = 0;
            let objY = 0;
            // El alcance de ESTE punto. Ver BORDE_AZAR y BORDE_ONDA.
            const borde =
              RADIO *
              (1 - BORDE_AZAR / 2 + azarFijo(c, r) * BORDE_AZAR + Math.sin(t * 0.6 + c * 0.09 + r * 0.13) * BORDE_ONDA);
            if (d2 < borde * borde) {
              // Curva en ese: el empujón nace y muere con pendiente cero, así
              // que no hay un escalón en el borde del alcance ni en el centro.
              const u = 1 - Math.sqrt(d2) / borde;
              // Curva en ese, y de las lentas de arrancar: nace y muere con
              // pendiente cero, así que no hay escalón ni en el borde del
              // alcance ni en el centro, y además se queda pegada al suelo un
              // buen trecho. Eso último es lo que importa aquí. Con la curva
              // suave de toda la vida, un punto a tres cuartos del borde ya
              // se movía un diez por ciento —poco, pero bastante para que se
              // vea que la imagen reacciona a un cursor que aún no ha
              // llegado—, y con esta se mueve la mitad de eso.
              const cerca = u * u * u * (u * (u * 6 - 15) + 10);
              // TODOS HACIA EL MISMO LADO, el del gesto, cada uno un poco
              // torcido respecto a él y no todos lo mismo: es lo que hace que
              // la trama se despeine en vez de irse en bloque. Ver
              // ARRASTRE_QUIETO.
              const ang =
                Math.atan2(raton.dirY, raton.dirX) + (azarFijo(c, r) - 0.5) * 1.1 * cerca;
              const empuje =
                EMPUJE * arrastre * cerca * fuerza * (0.6 + azarFijo(r, c) * 0.8);
              objX = Math.cos(ang) * empuje;
              objY = Math.sin(ang) * empuje;
            }

            // Ida y vuelta a pasos distintos. Se mira si este punto tiene que
            // apartarse MÁS de lo que ya está apartado: si es que sí, va casi
            // entero en un fotograma, y si es que no, es que el cursor se
            // aleja y toca volver a casa, que eso sí se hace con calma.
            const vuelve = objX * objX + objY * objY < despX[i] * despX[i] + despY[i] * despY[i];
            const paso = vuelve ? PASO_MIN + azarFijo(r + 7, c) * PASO_AZAR : PASO_IDA;
            despX[i] += (objX - despX[i]) * paso;
            despY[i] += (objY - despY[i]) * paso;
          }

          // EL DESVANECIDO DE ABAJO, HECHO QUITANDO PUNTOS Y NO CON UNA
          // MÁSCARA. El recorte termina en un corte recto y flotando en el
          // papel eso se lee como un error. En el último quinto se van
          // apagando puntos repartidos por la matriz, así que la figura se
          // deshace en la hoja, que es lo que hacía antes el degradado. Bajar
          // la opacidad en vez de quitarlos daría una niebla, no piezas.
          const y = r / filas;
          const difumina = y > 0.8 ? (y - 0.8) / 0.2 : 0;

          // Y UN PUÑADO DE PUNTOS QUE VA Y VIENE, para que la imagen respire
          // como una pantalla que se refresca en vez de quedarse clavada.
          // CADA UNO CON SU PROPIO COMPÁS: con la fase atada a la posición se
          // veían franjas diagonales barriendo la cara, y a color un punto
          // apagado no es una sombra, es papel, así que se notaba mucho. Son
          // pocos a la vez, repartidos y sin dibujar nada.
          const temblor = quieto ? 0 : Math.max(0, Math.sin(t * 1.6 + azarFijo(c, r) * 6.28)) * 0.012;

          // Cuánto se apaga este punto: lo que le toque del desvanecido, lo
          // que le falte de opacidad en el borde del recorte y el temblor.
          const apagar = difumina + (1 - a) * 0.8 + temblor;
          if (apagar > BAYER[(r & 7) * 8 + (c & 7)]) continue;

          let x = c * celda;
          let yy = r * celda;
          const lado = punto;
          let mezcla = 0;

          if (conCursor) {
            const ex = despX[i];
            const ey = despY[i];
            x += ex;
            yy += ey;
            // CUÁNTO LE HA LLEGADO EL CURSOR A ESTE PUNTO, medido por lo
            // lejos que está de su casilla y no por la distancia al ratón.
            // Así el color entra con el mismo retraso con el que se mueve, y
            // no hay dos tiempos distintos para lo mismo.
            //
            // El punto NO cambia de tamaño al apartarse. Creciendo, lo que se
            // movía dejaba de ser la misma trama: los puntos de alrededor del
            // cursor se volvían otra cosa, más gorda, y el ojo lo leía como un
            // bulto en vez de como una imagen que se abre. Moviéndose y nada
            // más, la trama sigue siendo la misma en todas partes.
            //
            // Y no se mide contra el empujón entero sino contra un tercio de
            // él: el recorrido completo solo lo hacen los puntos del medio y
            // yendo deprisa, así que pidiéndolo entero el color solo saldría
            // en los barridos rápidos y pasando despacio la figura se quedaba
            // gris.
            mezcla = Math.min(1, (Math.abs(ex) + Math.abs(ey)) / (EMPUJE * 0.34));
          }

          ctx.fillStyle = tono[i];
          ctx.fillRect(x, yy, lado, lado);

          // EL COLOR ASOMA POR DONDE PASA EL CURSOR. El punto se vuelve a
          // pintar encima con la foto sin desaturar y la transparencia que
          // le toque, así que el color entra y se va solo, con el mismo
          // vaivén que la trama. Solo pagan este segundo trazo los puntos
          // que el cursor está tocando.
          if (hayColor && mezcla > 0.02) {
            ctx.globalAlpha = mezcla;
            ctx.fillStyle = tonoColor[i];
            ctx.fillRect(x, yy, lado, lado);
            ctx.globalAlpha = 1;
          }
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

    // La de color no hace esperar a nada: la figura se dibuja con la primera
    // y cuando llega esta se rehace la rejilla para añadirle el color.
    if (imagenColor && srcColor) {
      imagenColor.onload = () => {
        if (listo) rejilla();
      };
      imagenColor.src = srcColor;
    }

    const ro = new ResizeObserver(() => {
      rejilla();
      ultimo = 0;
    });
    ro.observe(envoltorio);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      envoltorio.removeEventListener("pointermove", alMover);
      envoltorio.removeEventListener("pointerleave", alSalir);
      envoltorio.removeEventListener("pointerup", alSalir);
      envoltorio.removeEventListener("pointercancel", alSalir);
    };
  }, [src, srcColor]);

  return (
    <span className={`figura-tramada${className ? ` ${className}` : ""}`} ref={caja}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} width={ancho} height={alto} data-oculta={tramada ? "" : undefined} />
      <canvas ref={lienzo} role="img" aria-label={alt} />
    </span>
  );
}
