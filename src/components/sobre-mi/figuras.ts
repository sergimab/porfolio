// LAS FIGURAS DE LA MARCA.
//
// Seis trazos de pincel: lazos, rúbricas y barridos hechos a mano. Los usan la
// portada de «Sobre mí», las tarjetas de oficio y la pared del archivo, así que
// si cae un trazo o cambia un color, cambia en los tres sitios a la vez.
//
// Las nueve formas anteriores —pétalos, rayos y elipses macizas— siguen en
// `public/sobre-mi/recursos/antiguos/` por si hubiera que volver a ellas. Para
// recuperarlas basta devolverlas a su carpeta y volver a escribir esta lista:
// no hay nada más que las nombre.
//
// Cada SVG entra como RECORTE —una máscara—, no como imagen: el archivo pone la
// forma y la página pone el color. Por eso da igual de qué color venga dibujado
// dentro.
//
// El ORDEN es el de la rueda, y va alternando la hechura: uno apaisado, uno
// cuadrado, uno vertical. Seguidos por parecido se leerían como el mismo trazo
// repetido. Los colores son los de las cápsulas de categoría, repartidos de
// modo que dos seguidos nunca coincidan.
export type Figura = {
  n: number;
  /** El tamaño del dibujo dentro de su cuadro, en tanto por uno del lado.
   *  Está calculado para que los seis MANCHEN LO MISMO: el 1 es dos veces más
   *  ancho que alto y el 6 más del doble de alto que ancho, así que dibujarlos
   *  todos al mismo ancho dejaba al apaisado hecho una raya y al vertical
   *  comiéndose el cuadro. Lo que se iguala es el área, que es lo que el ojo
   *  mide cuando dice «grande» o «pequeña». */
  escala: number;
  color: string;
  /** La inclinación de reposo. Son trazos hechos a mano y ya vienen torcidos:
   *  los ángulos son pequeños, los justos para que no se alineen entre sí. */
  giro?: number;
};

export const FIGURAS: Figura[] = [
  { n: 1, escala: 0.949, color: "#db2777", giro: -6 }, // rosa de Branding · barrido largo
  { n: 2, escala: 0.61, color: "#2563eb", giro: 7 }, // azul de Fotografía · lazo que baja
  { n: 6, escala: 0.43, color: "#16a34a", giro: -9 }, // verde de Iberdrola · dos trazos verticales
  { n: 4, escala: 0.75, color: "#d97706", giro: 5 }, // ámbar de Motion Graphics · rúbrica ancha
  { n: 3, escala: 0.608, color: "#7c3aed", giro: -11 }, // violeta de 3D · rizo cerrado
  { n: 5, escala: 0.849, color: "#0d9488", giro: 8 }, // turquesa de UI / UX · dos barridos
];
