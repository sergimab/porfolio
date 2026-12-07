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

    // EL MODO DE LAS FIGURAS, que es lo único que hay en los dos sitios.
    //
    // En el teléfono LLEGAN: salen de fuera de cuadro y se van colocando
    // mientras la portada pasa por la pantalla. Allí la portada se ve entera
    // de un vistazo y las figuras quietas en su sitio no cuentan nada, así
    // que lo que aporta movimiento es el viaje.
    //
    // En escritorio YA ESTÁN PUESTAS al llegar a la portada —aparecen con la
    // foto, cada una en su esquina— y lo que hace el scroll es JUNTARLAS
    // hacia el centro, unas creciendo mucho y otras encogiendo mucho. Es el
    // gesto contrario al del teléfono y es a propósito: aquí la portada se
    // mira de frente y bien grande, así que lo que interesa es verla
    // completa desde el primer momento y que el scroll la deshaga, no que la
    // monte.
    caja.dataset.figuras = ancha ? "juntan" : "llegan";

    // Y el montaje de la portada —la foto subiendo, el nombre colocándose—
    // sigue siendo solo de escritorio.
    if (ancha) caja.dataset.entrada = "si";

    const nom = ancha ? sec.querySelector<HTMLElement>(".sm-nombre") : null;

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
      if (ancha) {
        const bajado = suPagina - r.top;
        const p = Math.min(1, Math.max(0, bajado / (alto * RECORRIDO)));
        caja.style.setProperty("--ent", String(p));
      }

      // EL PASO DE LA PORTADA POR LA PANTALLA, de 0 a 1. Cero justo antes de
      // asomar por abajo y uno cuando acaba de irse por arriba, así que el
      // medio es, más o menos, la portada llenando la pantalla.
      //
      // SE MIDE CONTRA LA PROPIA PORTADA Y NO CONTRA LA PÁGINA, al revés que
      // `--ent`. Antes el reparto de las figuras se calculaba sobre lo que
      // se llevaba bajado DE TODA LA PÁGINA, así que dependía de cuánto
      // hubiera por encima de la portada: encima hay fotos y tableros que
      // llegan cuando llegan, y cada uno que aparecía cambiaba el reparto.
      // Midiendo el viaje de la sección por la ventana, el número dice lo
      // mismo esté la portada donde esté.
      const viaje = alto + r.height;
      const paso = viaje > 0
        ? Math.min(1, Math.max(0, (alto - r.top) / viaje))
        : 1;

      if (ancha) {
        // LO QUE LAS FIGURAS LLEVAN JUNTÁNDOSE. Quietas en su esquina
        // mientras la portada sube a colocarse —hasta ese punto no pasa
        // nada, que es lo que se pidió: estar ya ahí al llegar— y a partir
        // de que llena la pantalla empiezan a arrimarse al centro. El tramo
        // se acaba antes de que la sección se vaya del todo: el último
        // trozo del viaje ya no se ve, y gastarlo ahí era quedarse a medias
        // en lo que sí se ve.
        const JUNTARSE_DESDE = 0.42;
        const JUNTARSE_HASTA = 0.88;
        const bruto = Math.min(1, Math.max(0,
          (paso - JUNTARSE_DESDE) / (JUNTARSE_HASTA - JUNTARSE_DESDE)));
        // Suavizado por los dos extremos: arrancan sin tirón desde quietas y
        // frenan al final en vez de chocar contra el tope.
        const ida = bruto * bruto * (3 - 2 * bruto);
        caja.style.setProperty("--ent-ida", ida.toFixed(4));
      } else {
        // Y EN EL TELÉFONO, LO QUE LES QUEDA PARA LLEGAR —no cuánto llevan—,
        // para que el cero sea estar en su sitio: lo que no tenga este
        // número puesto se encuentra la portada montada sin decir nada.
        //
        // EL VIAJE DURA EL TRAMO EN EL QUE SE LAS VE, y ese tramo no es el
        // paso entero de la sección: en el teléfono la sección es mucho más
        // alta que la pantalla y las figuras viven en su parte de arriba,
        // así que repartiendo sobre el paso completo seguirían llegando
        // cuando ya hace rato que se fueron por el filo. El tramo bueno es
        // el que va desde que el filo de arriba de la sección asoma por
        // abajo hasta que llega al filo de arriba de la pantalla: una
        // pantalla justa de scroll, que es exactamente mientras la portada
        // está entrando.
        const llegada = Math.min(1, Math.max(0, (alto - r.top) / alto));
        // Suavizado por los dos extremos y no al cuadrado. Al cuadrado el
        // grueso del viaje se hacía en la primera mitad del tramo —medido:
        // con el filo de la sección aún a doscientos píxeles del de arriba
        // ya llevaban el noventa y dos por ciento— y la otra mitad del
        // scroll las movía veintiocho píxeles, o sea nada. Así el camino se
        // reparte por igual, que es lo que se pidió, y aun así no hay ni
        // tirón de salida ni frenazo de llegada.
        const resto = 1 - llegada * llegada * (3 - 2 * llegada);
        caja.style.setProperty("--ent-resto", resto.toFixed(4));
      }
    });

    return () => {
      window.removeEventListener("resize", remedir);
      ro.disconnect();
      baja();
      delete caja.dataset.entrada;
      delete caja.dataset.figuras;
      caja.style.removeProperty("--ent");
      caja.style.removeProperty("--ent-resto");
      caja.style.removeProperty("--ent-ida");
    };
  }, [portada, ancha]);
}
