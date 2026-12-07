"use client";

import { useEffect, useState } from "react";
import { apuntarAlVaiven } from "./vaiven";

// LA ENTRADA DE LA PORTADA. Solo en escritorio: en el teléfono la portada
// va montada desde el principio, como estuvo siempre.
//
// La home abre como siempre —las cápsulas y las casillas arriba, y debajo
// «sergiosamente»— pero con la portada a medio montar: la foto no está
// todavía y el nombre espera un poco más abajo de su sitio. Al bajar, la
// foto sube hasta donde va y el nombre se coloca encima de ella, que es la
// portada de siempre.
//
// NADIE SE MUEVE DE SITIO EN LA MAQUETA. La foto sigue ocupando su hueco
// desde el principio aunque no se vea: lo que cambia es cómo se pinta, no
// cuánto mide. Escondiéndola de verdad, la página daría un salto al
// aparecer ella.
//
// Y UNA FLECHA mientras tanto, para decir que hay más abajo. Se va con la
// foto: en cuanto esta sube, ya ha dicho lo suyo.
//
// Va en el latido compartido, así que aquí dentro SOLO SE ESCRIBE: lo único
// que se calcula es cuánto se ha bajado, y el reparto de quién se mueve
// cuánto está en el CSS. Lo que hay que medir —en qué píxel de la página
// empieza la portada— se mide aparte y se guarda, porque solo cambia al
// cambiar la ventana. Ver vaiven.ts.

/** Lo que dura la entrada, en pantallas. Poco más de media: es un gesto de
 *  bienvenida, no un tramo que haya que recorrer. */
const RECORRIDO = 0.55;

/** De aquí para abajo, la portada va montada desde el principio: es el
 *  teléfono, y el mismo corte que usa el CSS de la sección. */
const SOLO_ESCRITORIO = "(min-width: 761px)";

export function useEntrada(portada: React.RefObject<HTMLElement | null>) {
  // EN EL TELÉFONO NO SE MONTA LA PORTADA, PERO LAS FIGURAS SÍ LLEGAN. Allí
  // la pantalla es un rollo largo y estrecho: la portada ya se ve entera de
  // un vistazo y hacerla llegar con el scroll no cuenta nada, solo retrasa lo
  // que el dedo iba a ver igual. Así que la foto está puesta, el nombre en su
  // sitio y no hay flecha —que el CSS esconde solo cuando no hay entrada—.
  // Lo que sí pasa en los dos sitios es lo de las figuras, y no es lo mismo
  // en uno que en otro: ver MODO más abajo.
  const [ancha, setAncha] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(SOLO_ESCRITORIO);
    const mirar = () => setAncha(mq.matches);
    mirar();
    mq.addEventListener("change", mirar);
    return () => mq.removeEventListener("change", mirar);
  }, []);

  useEffect(() => {
    const sec = portada.current;
    // La caja de fuera es la que lleva la marca y el número: la flecha vive
    // ahí, fuera de la sección, y desde dentro no podría leerlos.
    const caja = sec?.parentElement;
    if (!sec || !caja) return;

    // Quien pide menos movimiento se encuentra la portada montada desde el
    // principio. La entrada es movimiento y nada más: no cuenta nada que no
    // esté ya en lo que hay debajo.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // LAS FIGURAS HACEN LO MISMO EN LOS DOS SITIOS: están puestas en su
    // esquina y el scroll las arrima al centro, unas creciendo y otras
    // encogiendo. Lo lleva entero `fg-vaiven`, la animación atada a la cinta
    // de scroll del navegador, que la mueve la tarjeta gráfica.
    //
    // HUBO UNA VERSIÓN EN QUE EL TELÉFONO HACÍA LO CONTRARIO —las figuras
    // llegaban de fuera de cuadro— y el viaje lo calculaba este archivo
    // fotograma a fotograma. Iba a trompicones, y no por estar mal escrito:
    // en un teléfono el scroll por inercia no espera al hilo principal, así
    // que la cuenta llega tarde y el movimiento se ve a saltos. Es el mismo
    // techo que ya tenía medido FiguraGirando y por el que existe la cinta.
    // Quitado el cálculo, aquí no queda nada que hacer en el teléfono.
    caja.dataset.figuras = "juntan";

    // El montaje de la portada —la foto subiendo, el nombre colocándose— sí
    // es solo de escritorio, y es lo único que queda en este archivo.
    if (!ancha) {
      return () => {
        delete caja.dataset.figuras;
      };
    }
    caja.dataset.entrada = "si";

    const nom = sec.querySelector<HTMLElement>(".sm-nombre");

    /** Dónde empieza la portada en la página entera. */
    let suPagina = 0;
    const remedir = () => {
      const rs = sec.getBoundingClientRect();
      suPagina = rs.top + window.scrollY;
      if (!nom) return;

      // Sin la transformación puesta, que es justo lo que se va a calcular.
      nom.style.transform = "";
      const rn = nom.getBoundingClientRect();

      // EL NOMBRE, EN MEDIO DEL HUECO. Antes de bajar, debajo de los
      // módulos de arriba queda una franja vacía —la que luego llena la
      // foto— y el nombre se pone en su centro. Se mide y no se escribe
      // porque el hueco cambia con el alto de la pantalla y con lo que
      // midan los módulos.
      // LAS COLAS DE LA CURSIVA NO CABEN EN LA CAJA. La ese y la eme de la
      // marca barren por fuera de su renglón —por debajo y por la
      // izquierda—, así que centrando la caja a pelo la cola de la eme se
      // salía por el filo de abajo de la pantalla y se veía cortada. Se le
      // reserva un quinto de su propio alto, más un dedo de aire, y el
      // nombre no baja de ahí aunque el hueco diga otra cosa. Eso además
      // quita el aire de más que quedaba encima.
      const alto = window.innerHeight;
      const cola = rn.height * 0.22 + 16;
      const masAbajo = alto - cola - rn.height / 2;
      const medioDelHueco = Math.min((suPagina + alto) / 2, masAbajo);
      const suCentro = rn.top + window.scrollY + rn.height / 2;
      // Nunca hacia arriba: si no hay hueco que repartir, se queda donde
      // está y la entrada es solo la de la foto.
      sec.style.setProperty("--ent-baja", `${Math.max(0, medioDelHueco - suCentro)}px`);

      // Y SIN CORTARSE POR LOS LADOS. El nombre pasa del ancho de su caja a
      // propósito —lo que se busca es la mancha de letra—, pero pasarse
      // tanto que la sección le corte las puntas es otra cosa: en pantallas
      // grandes se comía la ese del final. Se encoge lo justo para caber
      // con un dedo de aire, y en las pantallas donde ya cabía no se toca.
      // Se miden con `scrollWidth` y `clientWidth`, que no saben de
      // transformaciones: con los rectángulos, la medida saldría del nombre
      // YA encogido y la cuenta se perseguiría a sí misma hasta dejar de
      // encoger. (Y las dos van en píxeles de maquetación, así que la
      // división sigue valiendo con el `zoom` de las pantallas grandes.)
      // El aire de los lados no es un número fijo: la cola de la ese sale
      // por la izquierda del renglón y lo que sobresale crece con el
      // cuerpo de la letra, así que se cuenta en ems y no en píxeles.
      const cuerpo = parseFloat(getComputedStyle(nom).fontSize) || 0;
      const aire = 24 + cuerpo * 0.16;
      const libre = sec.clientWidth - aire * 2;
      const ancho = nom.scrollWidth;
      // Con un suelo: en el teléfono el nombre SIEMPRE pasa del ancho de su
      // caja —allí lo que se busca es la mancha de letra y que asome por
      // los lados es parte de la idea—, y encogerlo hasta que cupiera
      // entero lo dejaba pequeño y tímido. Una décima de margen es lo que
      // arregla el corte feo de las pantallas grandes sin tocar aquello.
      const cabe = ancho > libre ? Math.max(0.9, libre / ancho) : 1;
      sec.style.setProperty("--ent-escala", String(cabe));
    };
    remedir();
    window.addEventListener("resize", remedir);

    // Y SE VUELVE A MEDIR CUANDO LLEGA LA LETRA. La cursiva de la marca se
    // descarga, así que la primera medida se toma con la de repuesto puesta
    // y el nombre mide otra cosa.
    document.fonts?.ready.then(remedir).catch(() => {});

    // Y SE VUELVE A MEDIR CUANDO LA PÁGINA CAMBIA DE ALTO. Encima de la
    // portada hay fotos y tableros que llegan cuando llegan, y cada uno que
    // aparece la empuja hacia abajo: con la medida de la carga, la entrada
    // se daba por terminada a media pantalla de scroll. La medida no
    // depende de por dónde se vaya —suma el scroll al rectángulo—, así que
    // se puede rehacer en cualquier momento.
    const ro = new ResizeObserver(remedir);
    ro.observe(document.body);

    const baja = apuntarAlVaiven(sec, (r, alto) => {
      // Cuánto se ha bajado, sacado del propio rectángulo: la portada sube
      // tanto como baja la página, así que la resta con su sitio en la
      // página dice el scroll sin tener que preguntarlo justo después de
      // haber escrito estilos.
      //
      // Y ESTO ES TODO LO QUE SE CALCULA AQUÍ. Lo de las figuras —arrimarse
      // al centro, crecer o encoger— lo lleva entero `fg-vaiven` con los
      // números que reparte Panel.tsx. Hubo un rato en que este archivo
      // montaba encima un segundo viaje con `--ent-ida`: las dos cosas se
      // sumaban y las figuras acababan el doble de lejos de lo medido,
      // cruzándose entre ellas. Un solo sitio decide dónde acaba cada una.
      const bajado = suPagina - r.top;
      const p = Math.min(1, Math.max(0, bajado / (alto * RECORRIDO)));
      caja.style.setProperty("--ent", String(p));
    });

    return () => {
      window.removeEventListener("resize", remedir);
      ro.disconnect();
      baja();
      delete caja.dataset.entrada;
      delete caja.dataset.figuras;
      caja.style.removeProperty("--ent");
    };
  }, [portada, ancha]);
}
