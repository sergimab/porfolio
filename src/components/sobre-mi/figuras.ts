// LAS FIGURAS DE LA MARCA.
//
// Son las mismas que se turnan detrás de la foto de «Sobre mí». Vivían dentro
// de aquel componente, donde eran su detalle interno; ahora las usan también la
// portada y el archivo visual, así que se mudan aquí. Si cayera una figura o
// cambiara un color, cambia en los tres sitios a la vez.
//
// Cada SVG entra como RECORTE —una máscara—, no como imagen: el archivo pone la
// forma y el color lo pone la página. Por eso da igual de qué color venga
// dibujado dentro.
//
// La lista va escrita a mano y no contando del 1 al 10: falta la 4 —la azul y
// amarilla, descartada— y no tendría sentido renumerar el resto de archivos
// cada vez que caiga una.
//
// El ORDEN es el de la rueda. La 6, la 7, la 8 y la 9 son elipses parecidas
// entre sí: seguidas se veían como la misma figura moviéndose un poco, así que
// van intercaladas entre las demás, nunca dos juntas.
//
// Y los colores son los siete de las cápsulas de categoría, repartidos de modo
// que dos seguidas nunca coincidan.
export type Figura = { n: number; w: number; h: number; color: string; giro?: number };

export const FIGURAS: Figura[] = [
  // Los giros. No los llevan todas: solo las que en su archivo salen a plomo
  // —bucles con el renglón horizontal, pétalos en cruz, rayos verticales—, que
  // son las que se leen como piezas colocadas en la retícula en vez de como
  // manchas. Las redondas de verdad (la 1 y la 3) se quedan rectas: girar algo
  // que es casi un círculo no se ve.
  //
  // Los dos rizos, el 6 y el 7, van torcidos en sentidos contrarios: seguidos en
  // la rueda, con la misma inclinación parecerían la misma figura repetida.
  { n: 6, w: 259.16, h: 122.53, color: "#d97706", giro: -8 }, // ámbar de Motion Graphics
  { n: 1, w: 128.29, h: 121.34, color: "#db2777" }, // rosa de Branding
  { n: 7, w: 215.59, h: 126.63, color: "#2563eb", giro: 7 }, // azul de Fotografía
  { n: 2, w: 114.79, h: 116.62, color: "#16a34a", giro: -14 }, // verde de Iberdrola
  { n: 8, w: 116.56, h: 121.17, color: "#0d9488", giro: 16 }, // turquesa de UI / UX
  { n: 3, w: 126.02, h: 123.43, color: "#7c3aed" }, // violeta de 3D
  { n: 9, w: 165.0, h: 114.01, color: "#dc2626", giro: 10 }, // rojo de Editorial
  { n: 5, w: 115.66, h: 119.52, color: "#d97706", giro: -12 },
  { n: 10, w: 100.64, h: 116.13, color: "#2563eb", giro: 9 },
];

export type Recurso = {
  id: number;
  alto: string;
  proporcion: string;
  color: string;
  giro: string;
  recorte: string;
};

// La forma media, que es la vara de medir: con ella, el tamaño que se pide es
// literalmente el lado de una figura cuadrada.
const media = FIGURAS.reduce((t, f) => t + Math.sqrt(f.h / f.w), 0) / FIGURAS.length;

/** Prepara las figuras para pintarlas.
 *
 *  Los anchos son muy distintos —la 6 es dos veces más ancha que alta y la 10
 *  es más alta que ancha—, así que igualarlas por el alto las dejaba
 *  desiguales: la ancha se comía el cuadro y las redondas parecían pequeñas.
 *
 *  Lo que se iguala es el ÁREA, que es lo que el ojo mide cuando dice «grande»
 *  o «pequeña». De ahí sale el alto de cada una: cuanto más ancha es, más
 *  bajita se pone, y todas ocupan lo mismo en pantalla.
 *
 *  @param tamano    el lado de una figura cuadrada, en % del cuadro que las contiene
 *  @param anchoMaximo tope de ancho, para que las muy apaisadas no se desmanden
 */
export function prepararFiguras(tamano: number, anchoMaximo: number): Recurso[] {
  return FIGURAS.map(f => {
    const porArea = (tamano * Math.sqrt(f.h / f.w)) / media;
    const porAncho = (anchoMaximo * f.h) / f.w;
    return {
      id: f.n,
      alto: `${Math.min(porArea, porAncho).toFixed(1)}%`,
      proporcion: `${f.w} / ${f.h}`,
      color: f.color,
      giro: `${f.giro ?? 0}deg`,
      recorte: `url(/sobre-mi/recursos/recurso-${f.n}.svg)`,
    };
  });
}
