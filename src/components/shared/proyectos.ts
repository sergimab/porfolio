// EL CATÁLOGO DE PROYECTOS, en un solo sitio.
//
// Vivía dentro de la home, que es donde se usaba, pero desde que las páginas de
// proyecto también recomiendan proyectos hacía falta en dos sitios a la vez. Y
// un catálogo duplicado es un catálogo que se desincroniza: se le cambia el
// nombre a un proyecto en un lado y en el otro sigue el viejo.
//
// De aquí salen el título en los dos idiomas, la portada y el tono de la
// categoría, que es lo que pinta la banda de color de cada tarjeta.

export type Categoria = {
  id: string;
  label: string;
  labelEn: string;
  color: string;
  border: string;
  hue: number;
  /** La banda al revés: fondo encendido en vez de oscuro. Ver LUMINANCIA_CLARA
   *  en organico.ts. */
  claro?: boolean;
};

export const CATEGORIAS: Categoria[] = [
  // Motion y Fotografía se intercambiaron el color: el azul es de Motion y el
  // ámbar de Fotografía. Al cambiar el tono hay que cambiar también el de la
  // página del proyecto de Motion, que lo saca de aquí.
  {
    id: "motion",
    label: "Motion Graphics",
    labelEn: "Motion Graphics",
    color: "rgba(37,99,235,0.12)",
    border: "rgba(37,99,235,0.6)",
    hue: 217,
  },
  {
    id: "branding",
    label: "Branding",
    labelEn: "Branding",
    color: "rgba(219,39,119,0.12)",
    border: "rgba(219,39,119,0.6)",
    hue: 330,
  },
  // LA ÚNICA CÁPSULA CLARA. Ver LUMINANCIA_CLARA en organico: el naranja es el
  // único tono de las siete que al oscurecerse no se apaga, se convierte en
  // marrón. Así que esta lleva la banda al revés —fondo encendido y nombre en
  // tinta— y es la forma de que se vea naranja de verdad.
  {
    id: "fotografia",
    label: "Fotografía",
    labelEn: "Photography",
    color: "rgba(217,119,6,0.15)",
    border: "rgba(217,119,6,0.7)",
    hue: 32,
    claro: true,
  },
  {
    id: "iberdrola",
    label: "Iberdrola",
    labelEn: "Iberdrola",
    color: "rgba(22,163,74,0.12)",
    border: "rgba(22,163,74,0.6)",
    hue: 142,
  },
  {
    id: "uiux",
    label: "UI / UX",
    labelEn: "UI / UX",
    color: "rgba(13,148,136,0.12)",
    border: "rgba(13,148,136,0.6)",
    hue: 175,
  },
  {
    id: "3d",
    label: "3D",
    labelEn: "3D",
    color: "rgba(124,58,237,0.12)",
    border: "rgba(124,58,237,0.6)",
    hue: 262,
  },
  // Rojo, y no el verde lima de antes: aquel tono quedaba a 58° del verde de
  // Iberdrola y a esa distancia los dos verdes se confundían de un vistazo. El
  // 1 es el punto más alejado del hueco que queda libre —a 31° del rosa de
  // Branding por un lado y a 31° del ámbar de Motion por el otro—, así que
  // reparte a partes iguales lo poco que hay.
  {
    id: "editorial",
    label: "Editorial",
    labelEn: "Editorial",
    color: "rgba(220,38,38,0.13)",
    border: "rgba(220,38,38,0.6)",
    hue: 1,
  },
];

// EL NOMBRE DEL PROYECTO EN LA DIRECCIÓN.
//
// `id` sigue siendo la clave interna —m1, b3, u2— porque la usan la tabla de
// páginas, los recomendados y el color de cada categoría. Pero no sirve para
// una dirección: /proyecto/u2 no le dice nada a quien lo lee ni a Google.
//
// `slug` es ese mismo proyecto escrito para una persona. Va escrito a mano y no
// deducido del título, y a propósito: deducirlo significaría que cambiar una
// palabra del título rompe un enlace que alguien ya tiene guardado.
//
// Solo tiene que ser único DENTRO de su categoría, así que «el-arte-del-miedo»
// puede estar en motion, en branding y en uiux sin chocar: cada uno vive en una
// carpeta distinta.
//
// Y `resumen` es la línea que se lee FUERA del sitio: la que sale debajo del
// título cuando alguien pega el enlace del proyecto en WhatsApp o en LinkedIn,
// y la que enseña Google bajo el resultado. Es la entradilla de la página
// apretada en una frase, y vive aquí y no en cada página porque es el único
// sitio desde el que se puede escribir la tarjeta de un proyecto sin montar la
// página entera. Se corrigen todas de una pasada en este archivo.
export type Proyecto = {
  id: string;
  slug: string;
  title: string;
  titleEn: string;
  cover?: string;
  resumen: string;
  resumenEn: string;
  /**
   * EL MISMO TRABAJO, VISTO DESDE OTRA DISCIPLINA. Varios proyectos del
   * catálogo son en realidad uno solo partido en fichas: Espacio vacío es la
   * campaña y la app, El Arte del Miedo es la identidad, la app y las piezas
   * en movimiento, Elysium es el 3D, la web y el disco. Son fichas aparte
   * porque cada una enseña una disciplina, pero quien termina de leer una
   * quiere la de al lado antes que ninguna otra cosa.
   *
   * El parentesco se escribe a mano y no se deduce del `slug`: Elysium, la web
   * de Elysium y Disco Elysium son la misma familia con tres direcciones
   * distintas, y ningún parecido de texto habría dado con ello.
   */
  familia?: string;
  /**
   * Una ficha que existe en el catálogo pero cuya página todavía no está
   * hecha: se abre en un «Próximamente». Sale en su categoría, pero no se
   * recomienda al pie de otro proyecto, que sería mandar a alguien a una
   * página vacía.
   */
  enObras?: boolean;
};

export const PROYECTOS: Record<string, Proyecto[]> = {
  motion: [
    {
      id: "m1",
      familia: "yelmo",
      slug: "yelmo-cines",
      title: "Motion Yelmo Cines",
      titleEn: "Yelmo Cines motion",
      cover: "/covers/motion-yelmo.webp",
      resumen:
        "La tercera pata del rebranding de Yelmo: poner la marca en movimiento, del vídeo promocional a las piezas animadas del sistema.",
      resumenEn:
        "The third strand of the Yelmo rebrand: setting the brand in motion, from the promo video to the animated pieces of the system.",
    },
    {
      id: "m2",
      familia: "arte-del-miedo",
      slug: "el-arte-del-miedo",
      title: "Motion El Arte del Miedo",
      titleEn: "The Art of Fear motion",
      cover: "/covers/el-arte-del-miedo-motion.webp",
      resumen:
        "Cinco piezas sin una palabra que cuentan qué se puede hacer dentro de la app de El Arte del Miedo, cada una legible en dos segundos.",
      resumenEn:
        "Five wordless pieces telling you what can be done inside The Art of Fear app, each one readable in two seconds.",
    },
    {
      id: "m3",
      slug: "spotify-wrapped",
      title: "Spotify Wrapped 2026",
      titleEn: "Spotify Wrapped 2026",
      cover: "/covers/spotify-wrapped.webp",
      resumen:
        "Mi versión de las animaciones del Wrapped de 2026, rehechas desde cero en After Effects.",
      resumenEn:
        "My take on the 2026 Wrapped animations, rebuilt from scratch in After Effects.",
    },
  ],
  branding: [
    {
      id: "b1",
      familia: "espacio-vacio",
      slug: "espacio-vacio",
      title: "Espacio vacío",
      titleEn: "Empty space",
      cover: "/covers/espacio-vacio.webp",
      resumen:
        "Una campaña de concienciación sobre la adicción a las redes sociales, hecha en equipo de tres.",
      resumenEn:
        "An awareness campaign about social media addiction, made by a team of three.",
    },
    {
      id: "b2",
      familia: "yelmo",
      slug: "yelmo-cines",
      title: "Rebranding Yelmo Cines",
      titleEn: "Yelmo Cines rebranding",
      cover: "/covers/rebranding-yelmo.webp",
      resumen:
        "El rebranding de una marca de cine resuelto en tres disciplinas: branding, prototipado web y animación.",
      resumenEn:
        "The rebrand of a cinema chain resolved across three disciplines: branding, web prototyping and animation.",
    },
    {
      id: "b3",
      familia: "arte-del-miedo",
      slug: "el-arte-del-miedo",
      title: "El Arte del Miedo",
      titleEn: "The Art of Fear",
      cover: "/covers/el-arte-del-miedo-branding.webp",
      resumen:
        "La identidad de una exposición para el Museo del Prado donde ochenta cuadros cuelgan sin cartela, con carteles que simulan el propio efecto de escaneo.",
      resumenEn:
        "The identity for an exhibition at the Museo del Prado where eighty paintings hang with no caption, with posters that mimic the scanning effect itself.",
    },
    {
      id: "b4",
      slug: "sala-equis",
      title: "Rebranding Sala Equis",
      titleEn: "Sala Equis rebranding",
      cover: "/covers/rebranding-sala-equis.webp",
      resumen:
        "Un cine con bar en el centro de Madrid cuya marca no lo contaba. El nombre se acorta a Equix y la identidad se construye con un haz de luz contra una superficie.",
      resumenEn:
        "A cinema with a bar in central Madrid whose brand did not say so. The name shortens to Equix and the identity is built from a beam of light against a surface.",
    },
  ],
  fotografia: [
    {
      id: "f1",
      familia: "tokio",
      slug: "afiche-orquesta-tokio",
      title: "Afiche Orquesta Tokio",
      titleEn: "Orquesta Tokio poster",
      cover: "/covers/orquesta-tokio.webp",
      resumen:
        "El cartel de la gira de la Orquesta Tokio, montado con fotos que llegan dadas, donde el trabajo está en el encuadre, la luz y el color.",
      resumenEn:
        "The tour poster for Orquesta Tokio, built from photographs that arrive as given, where the work lies in the framing, the light and the colour.",
    },
    {
      id: "f2",
      familia: "tokio",
      slug: "galeria-orquesta-tokio",
      title: "Galería Orquesta Tokio",
      titleEn: "Orquesta Tokio gallery",
      cover: "/covers/orquesta-tokio-fotos.webp",
      resumen:
        "Las cuarenta fotos de la sesión de la Orquesta Tokio, más allá de las tomas que acabaron en el cartel.",
      resumenEn:
        "The forty photographs from the Orquesta Tokio session, beyond the frames that made it onto the poster.",
    },
  ],
  iberdrola: [
    {
      id: "i2",
      enObras: true,
      slug: "sistema-de-diseno",
      title: "Sistema de diseño",
      titleEn: "Design system",
      resumen: "El sistema de diseño de la web corporativa de Iberdrola.",
      resumenEn: "The design system behind Iberdrola's corporate website.",
    },
    {
      id: "i5",
      slug: "sistema-de-ilustraciones",
      title: "Sistema de ilustraciones",
      titleEn: "Illustration system",
      cover: "/covers/sistema-ilustraciones.svg",
      resumen:
        "Un sistema visual para Iberdrola: qué estilo, qué piezas y para qué contexto, con el holding y Iberdrola España bien distinguidos.",
      resumenEn:
        "A visual system for Iberdrola: which style, which pieces and for which context, keeping the holding and Iberdrola España clearly apart.",
    },
    {
      id: "i1",
      slug: "infografias",
      title: "Infografías",
      titleEn: "Infographics",
      cover: "/covers/infografias.webp",
      resumen:
        "Una muestra de las más de 160 infografías diseñadas para la web corporativa de Iberdrola.",
      resumenEn:
        "A sample of the 160-plus infographics designed for Iberdrola's corporate website.",
    },
    {
      id: "i3",
      slug: "newsletters",
      title: "Newsletters",
      titleEn: "Newsletters",
      cover: "/covers/newsletters.webp",
      resumen:
        "Piezas de email para Iberdrola, con la identidad de marca y una jerarquía que se lee en cualquier cliente de correo.",
      resumenEn:
        "Email pieces for Iberdrola, pairing the brand identity with a hierarchy that reads in any mail client.",
    },
    {
      id: "i4",
      slug: "iconografia",
      title: "Iconografía",
      titleEn: "Iconography",
      cover: "/covers/iberdrola-iconografia.svg",
      resumen:
        "Un sistema de más de 500 iconos para la web de Iberdrola, coherente en trazo, peso y rejilla.",
      resumenEn:
        "A system of more than 500 icons for Iberdrola's website, consistent in stroke, weight and grid.",
    },
  ],
  uiux: [
    {
      id: "u1",
      familia: "elysium",
      slug: "web-de-elysium",
      title: "Web de Elysium",
      titleEn: "Elysium website",
      cover: "/covers/elysium-web.webp",
      resumen:
        "La web de Elysium funcionando: los símbolos de cada era en 3D, el test y tu símbolo generado en vivo.",
      resumenEn:
        "The Elysium website in action: each era's symbols in 3D, the test and your own symbol generated live.",
    },
    {
      id: "u2",
      familia: "espacio-vacio",
      slug: "espacio-vacio",
      title: "App Espacio vacío",
      titleEn: "Empty space app",
      cover: "/covers/espacio-vacio-app.webp",
      resumen:
        "La app de la campaña Espacio vacío, que registra solo el tiempo que pasas en redes y, a mano, lo que de verdad te importa.",
      resumenEn:
        "The app for the Empty Space campaign, logging your time on social media on its own and, by hand, what actually matters to you.",
    },
    {
      id: "u3",
      familia: "arte-del-miedo",
      slug: "el-arte-del-miedo",
      title: "App El Arte del Miedo",
      titleEn: "The Art of Fear app",
      cover: "/covers/el-arte-del-miedo-app.webp",
      resumen:
        "La app de una exposición sin cartelas. Escaneas el cuadro y te cuenta, con ayuda de psicólogos, qué miedo esconde.",
      resumenEn:
        "The app for an exhibition with no captions. You scan the painting and it tells you, with help from psychologists, which fear it hides.",
    },
    // ESCONDIDO, NO BORRADO. La ficha se queda escrita y comentada: quitarla
    // del catálogo la saca de la rejilla de la categoría, del archivo de la
    // portada y de las rutas que se generan, que es todo lo que hacía falta,
    // y devolverla es descomentar esta línea.
    // { id: "u4", slug: "web-porfolio", title: "Web Porfolio", titleEn: "Portfolio website", cover: "/covers/sistema-porfolio.webp", resumen: "La web de este porfolio por dentro: el sistema que la sostiene.", resumenEn: "This portfolio's website from the inside: the system that holds it up." },
  ],
  "3d": [
    {
      id: "d1",
      familia: "elysium",
      slug: "elysium",
      title: "Elysium",
      titleEn: "Elysium",
      cover: "/covers/elysium-3D.webp",
      resumen:
        "El TFG, con Lady Gaga convertida en deidad y su discografía en un santuario, donde cada fan genera su propio álbum con una portada única.",
      resumenEn:
        "The degree project, with Lady Gaga turned into a deity and her discography into a sanctuary, where each fan generates their own album with a unique cover.",
    },
    {
      id: "d2",
      slug: "mareas",
      title: "Mareas",
      titleEn: "Tides",
      cover: "/covers/mareas-3D.webp",
      resumen:
        "Tres esferas sobre el mar, cada una con su manera de moverse, entre el hiperrealismo del material y lo mínimo del gesto.",
      resumenEn:
        "Three spheres over the sea, each with its own way of moving, between hyperreal material and minimal gesture.",
    },
  ],
  editorial: [
    {
      id: "e1",
      familia: "elysium",
      slug: "disco-elysium",
      title: "Disco Elysium",
      titleEn: "Disco Elysium",
      cover: "/covers/elysium-editorial.webp",
      resumen:
        "El álbum de Elysium en físico: del primer pliego al propio disco, todo hablando el mismo idioma visual.",
      resumenEn:
        "The Elysium album in physical form: from the first spread to the record itself, all speaking one visual language.",
    },
  ],
};

/** Un proyecto con el tono de su categoría, buscado por su id. Devuelve null si
 *  el id no existe, que es mejor que reventar la página por una errata. */
export function buscarProyecto(
  id: string,
): (Proyecto & { categoria: string; hue: number; claro?: boolean }) | null {
  for (const cat of CATEGORIAS) {
    const p = PROYECTOS[cat.id]?.find((x) => x.id === id);
    // La categoría viaja con el proyecto porque es la mitad de su dirección.
    if (p) return { ...p, categoria: cat.id, hue: cat.hue, claro: cat.claro };
  }
  return null;
}

/** La dirección pública de un proyecto: /categoria/nombre.
 *
 *  Un solo sitio donde se decide cómo se escribe, para que los tres lugares que
 *  pintan tarjetas no puedan discrepar. */
export function rutaDe(categoria: string, slug: string): string {
  return `/${categoria}/${slug}`;
}

/** El mismo dato buscado al revés: de la dirección al proyecto. Es lo que
 *  necesita la página para saber qué pintar. Devuelve null si no existe, que es
 *  lo que convierte una dirección inventada en un 404 limpio. */
export function buscarPorRuta(
  categoria: string,
  slug: string,
): (Proyecto & { categoria: string; hue: number; claro?: boolean }) | null {
  const cat = CATEGORIAS.find((c) => c.id === categoria);
  if (!cat) return null;
  const p = PROYECTOS[categoria]?.find((x) => x.slug === slug);
  if (!p) return null;
  return { ...p, categoria, hue: cat.hue, claro: cat.claro };
}

/* ── QUÉ SE RECOMIENDA AL PIE DE UN PROYECTO ───────────────────────────────
   POR CERCANÍA, Y EN ESE ORDEN.

   Antes cada página llevaba su lista escrita a mano, y se notaba: unas tenían
   cuatro proyectos y otras uno solo, que además salía gigante porque una
   tarjeta sola se reparte el ancho entero de la página. Y la lista no se
   actualizaba al entrar un proyecto nuevo, porque había que acordarse de
   dieciocho sitios.

   El orden sale de lo cerca que está cada proyecto del que se acaba de leer:

   1. LA FAMILIA. El mismo trabajo contado desde otra disciplina. Quien termina
      la app de Espacio vacío quiere la campaña, no otra app cualquiera.
   2. LA CATEGORÍA. Lo que se parece en oficio, que es por lo que alguien está
      en esa parte del sitio.
   3. EL RESTO, empezando por el siguiente del catálogo y dando la vuelta. No
      es un relleno al azar: así cada página termina con una cola distinta en
      vez de las dieciocho con los mismos tres de siempre.

   El mínimo son cinco porque de cuatro en adelante las tarjetas dejan de
   repartirse el ancho y pasan a la tira que se arrastra, que es lo que
   convierte el pie en algo que se recorre. */
export function relacionados(id: string, minimo = 5): string[] {
  const todos: (Proyecto & { categoria: string })[] = [];
  for (const cat of CATEGORIAS)
    for (const p of PROYECTOS[cat.id] ?? []) todos.push({ ...p, categoria: cat.id });

  const yo = todos.find((p) => p.id === id);
  // Un id que no existe no tira la página: se devuelve lo que haya.
  const sirve = (p: (typeof todos)[number]) => p.id !== id && !p.enObras;

  const familia = yo?.familia ? todos.filter((p) => sirve(p) && p.familia === yo.familia) : [];
  const categoria = yo ? todos.filter((p) => sirve(p) && p.categoria === yo.categoria) : [];

  // La vuelta empieza justo detrás del proyecto actual.
  const desde = yo ? todos.indexOf(yo) + 1 : 0;
  const vuelta = todos.slice(desde).concat(todos.slice(0, desde)).filter(sirve);

  const elegidos: string[] = [];
  for (const p of [...familia, ...categoria, ...vuelta]) {
    if (elegidos.length >= minimo) break;
    if (!elegidos.includes(p.id)) elegidos.push(p.id);
  }
  return elegidos;
}

/** Todas las direcciones, para que Next las genere por adelantado y de paso
 *  para comprobar de una pasada que no hay dos iguales. */
export function todasLasRutas(): { categoria: string; slug: string }[] {
  const fuera: { categoria: string; slug: string }[] = [];
  for (const cat of CATEGORIAS) {
    for (const p of PROYECTOS[cat.id] ?? [])
      fuera.push({ categoria: cat.id, slug: p.slug });
  }
  return fuera;
}

/** De la clave interna a la dirección, para redirigir los enlaces viejos. */
export function rutaDeId(id: string): string | null {
  for (const cat of CATEGORIAS) {
    const p = PROYECTOS[cat.id]?.find((x) => x.id === id);
    if (p) return rutaDe(cat.id, p.slug);
  }
  return null;
}
