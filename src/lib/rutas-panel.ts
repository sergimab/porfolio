// LAS DIRECCIONES PROPIAS DE LOS APARTADOS DE LA PORTADA.
//
// «Sobre mí», el currículum y el contacto no son páginas: son paneles de la
// portada. Pero tienen dirección —/sobre-mi, /cv, /contacto— para poder
// enlazarse, guardarse y compartirse. La correspondencia vive aquí, en un
// solo sitio, porque la usan tres piezas que no se conocen entre ellas: la
// portada, para saber qué panel abrir y para mantener la barra al día; y los
// dos menús, para saber si ya están en la portada o tienen que ir a ella.

export const CAMINO_DE_PANEL: Record<string, string> = {
  about: "/sobre-mi",
  cv: "/cv",
  contacto: "/contacto",
};

/** El camino de un panel. La portada es «/». */
export function caminoDePanel(id: string): string {
  return CAMINO_DE_PANEL[id] ?? "/";
}

/** ¿Este camino es la portada, abierta por donde sea? */
export function esLaPortada(pathname: string): boolean {
  return pathname === "/" || Object.values(CAMINO_DE_PANEL).includes(pathname);
}
