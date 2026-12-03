// LAS FIGURAS DE LA MARCA.
//
// Seis trazos de pincel: lazos, rúbricas y barridos hechos a mano. Los usan la
// portada de «Sobre mí», las tarjetas de oficio y la pared del archivo, así que
// si cae un trazo o cambia algo, cambia en los tres sitios a la vez.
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
// NO LLEVAN COLOR PROPIO. Van con la tinta del sistema: negra sobre el papel
// claro y casi blanca en el oscuro. Antes cada una traía su color de cápsula y
// la portada parecía un muestrario; en tinta se leen como lo que son, trazos de
// la misma mano. Quien necesite otro color se lo pasa a `FiguraGirando`, que es
// lo que hacen los discos de oficio para recortarse del cartón.
//
// El ORDEN es el de la rueda, y va alternando la hechura: uno apaisado, uno
// cuadrado, uno vertical. Seguidos por parecido se leerían como el mismo trazo
// repetido.
export type Figura = {
  n: number;
  /** El tamaño del dibujo dentro de su cuadro, en tanto por uno del lado.
   *  Está calculado para que los seis MANCHEN LO MISMO: el 1 es dos veces más
   *  ancho que alto y el 6 más del doble de alto que ancho, así que dibujarlos
   *  todos al mismo ancho dejaba al apaisado hecho una raya y al vertical
   *  comiéndose el cuadro. Lo que se iguala es el área, que es lo que el ojo
   *  mide cuando dice «grande» o «pequeña». */
  escala: number;
  /** La inclinación de reposo. Son trazos hechos a mano y ya vienen torcidos:
   *  los ángulos son pequeños, los justos para que no se alineen entre sí. */
  giro?: number;
};

export const FIGURAS: Figura[] = [
  { n: 1, escala: 0.949, giro: -6 }, // barrido largo
  { n: 2, escala: 0.61, giro: 7 }, // lazo que baja
  { n: 6, escala: 0.43, giro: -9 }, // dos trazos verticales
  { n: 4, escala: 0.75, giro: 5 }, // rúbrica ancha
  { n: 3, escala: 0.608, giro: -11 }, // rizo cerrado
  { n: 5, escala: 0.849, giro: 8 }, // dos barridos
];
