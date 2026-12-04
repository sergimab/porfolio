"use client";

// UN SOLO LATIDO PARA TODO LO QUE SE MUEVE AL BAJAR.
//
// Antes cada figura traía su propio oyente de scroll y su propio fotograma
// pedido, y el paralaje de las piezas otro más. En la portada eso son
// dieciséis figuras y catorce piezas: treinta oyentes que se despiertan en el
// mismo scroll.
//
// Lo caro no era despertarlos. Era el ORDEN en que trabajaban. Cada uno
// MEDÍA su elemento y acto seguido le ESCRIBÍA el estilo, y el siguiente
// volvía a medir. Medir después de escribir obliga al navegador a rehacer la
// cuenta de dónde está cada cosa de la página antes de contestar, así que en
// vez de un recálculo por fotograma salían treinta. En un ordenador no se
// nota; en un móvil es exactamente el trompicón que se ve al subir y bajar.
//
// Aquí se hace al revés y en dos tiempos: PRIMERO SE MIDE TODO y después SE
// PINTA TODO. Un recálculo por fotograma, pase lo que pase y haya los
// elementos que haya.
//
// Quien se apunta no mide: recibe ya medido su rectángulo y el alto de la
// ventana, y lo único que le toca es escribir. Esa es la regla de la casa, y
// es lo que mantiene la promesa de los dos tiempos.

type Apunte = {
  el: HTMLElement;
  /** Solo escribe. Medir aquí dentro rompe el invariante y devuelve el
   *  trompicón que esto venía a quitar. */
  pintar: (r: DOMRect, altoVentana: number) => void;
};

const apuntados = new Set<Apunte>();

let raf = 0;
let pendiente = false;
let escuchando = false;

function pintarTodo() {
  pendiente = false;
  const alto = window.innerHeight;

  // Primer tiempo: medir. Nada de lo de aquí toca el estilo de nada.
  const medidas: { a: Apunte; r: DOMRect }[] = [];
  for (const a of apuntados) medidas.push({ a, r: a.el.getBoundingClientRect() });

  // Segundo tiempo: pintar. Nada de lo de aquí vuelve a medir.
  for (const { a, r } of medidas) a.pintar(r, alto);
}

function alMover() {
  // Un cálculo por fotograma. El scroll dispara muchos más avisos que
  // fotogramas tiene la pantalla, y hacer la cuenta en todos ellos es trabajo
  // que nadie llega a ver.
  if (pendiente) return;
  pendiente = true;
  raf = requestAnimationFrame(pintarTodo);
}

/** Apunta un elemento al latido. Devuelve cómo darse de baja. */
export function apuntarAlVaiven(el: HTMLElement, pintar: Apunte["pintar"]) {
  const a: Apunte = { el, pintar };
  apuntados.add(a);

  if (!escuchando) {
    escuchando = true;
    window.addEventListener("scroll", alMover, { passive: true });
    window.addEventListener("resize", alMover);
  }

  // Colocarse ya, sin esperar a que nadie toque la rueda: lo que se ve al
  // cargar tiene que estar en su sitio desde el principio.
  alMover();

  return () => {
    apuntados.delete(a);
    // El último que se va apaga la luz. Al cambiar de panel no queda un
    // oyente de scroll vivo sin nadie a quien servir.
    if (!apuntados.size && escuchando) {
      escuchando = false;
      pendiente = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", alMover);
      window.removeEventListener("resize", alMover);
    }
  };
}
