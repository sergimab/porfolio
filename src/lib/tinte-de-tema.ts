/* EL TINTE QUE CRUZA LA PÁGINA AL CAMBIAR DE MODO.

   Hasta ahora, al pulsar el interruptor, el sitio entero cambiaba de color de
   golpe, en un solo fotograma. Funciona, pero no se entiende: el ojo ve un
   parpadeo y no sabe de dónde ha venido. Lo que se hace aquí es teñir la
   página con un círculo que crece desde el propio interruptor, de modo que el
   cambio sale de donde se ha tocado y se extiende hasta las esquinas.

   NO SE PINTA NADA ENCIMA. Esto no es un velo de color que tape la página ni
   dos copias del sitio montadas a mano: es la transición de vistas del
   navegador, que hace una foto de cómo está la página antes del cambio y otra
   de cómo queda después, y nos deja animar la de después por encima de la de
   antes. Así lo que se ve crecer dentro del círculo es el sitio de verdad en
   el otro modo, con sus fotos, su fondo animado y su texto, no una
   aproximación.

   Y SI EL NAVEGADOR NO SABE HACERLO, o quien mira ha pedido que no haya
   movimiento, el cambio ocurre igual y en seco, como siempre. Esto es un
   adorno encima de algo que ya funciona, nunca un requisito para que funcione:
   el modo se cambia antes de saber si habrá animación. */

type Aplicar = () => void;

type DocumentoConTransicion = Document & {
  startViewTransition?: (cb: Aplicar) => {
    ready: Promise<void>;
    finished: Promise<void>;
  };
};

// Medio segundo largo. Menos y el círculo no llega a leerse como un gesto que
// viene del interruptor; más y se convierte en una espera para algo que, al fin
// y al cabo, es pulsar un botón.
const DURACION = 560;

// Arranca rápido y frena largo al final, que es como se comporta algo que se
// expande por su propio impulso. La de rebote del interruptor aquí no vale: una
// mancha de color que se pasa de las esquinas y vuelve se ve como un fallo.
const CURVA = "cubic-bezier(0.22, 1, 0.36, 1)";

export function cambiarTemaConTinte(origen: DOMRect | null, aplicar: Aplicar) {
  const doc = document as DocumentoConTransicion;
  const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (quieto || typeof doc.startViewTransition !== "function") {
    aplicar();
    return;
  }

  // La marca enciende las reglas de globals.css que apagan el fundido que el
  // navegador haría por su cuenta. Va en el documento y no en una hoja suelta
  // porque las fotos de la transición cuelgan de la raíz, no de ningún
  // componente, y así no afectan a ninguna otra transición de vistas que pueda
  // haber en el futuro (una de navegación entre páginas, por ejemplo).
  const raiz = document.documentElement;
  raiz.dataset.tinte = "";

  const transicion = doc.startViewTransition(aplicar);

  void transicion.ready.then(() => {
    // El centro del interruptor. Sin él —un cambio hecho desde otro sitio— el
    // círculo sale del centro de arriba, que es donde está la barra.
    const x = origen ? origen.left + origen.width / 2 : window.innerWidth / 2;
    const y = origen ? origen.top + origen.height / 2 : 0;

    // EL RADIO ES HASTA LA ESQUINA MÁS LEJANA, no hasta el borde más cercano.
    // Con lo segundo el círculo deja de crecer cuando toca el lado de la
    // pantalla y las cuatro esquinas se quedan sin teñir.
    const radio = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );

    raiz.animate(
      {
        clipPath: [
          `circle(0px at ${x}px ${y}px)`,
          `circle(${radio}px at ${x}px ${y}px)`,
        ],
      },
      {
        duration: DURACION,
        easing: CURVA,
        // Se anima la foto de DESPUÉS, recortada en círculo y por encima. La de
        // antes se queda quieta debajo haciendo de fondo. Al revés —recortando
        // la de antes para que se encoja— el círculo se leería como un agujero
        // que se cierra, no como un tinte que avanza.
        pseudoElement: "::view-transition-new(root)",
      },
    );
  });

  void transicion.finished.finally(() => {
    delete raiz.dataset.tinte;
  });
}
