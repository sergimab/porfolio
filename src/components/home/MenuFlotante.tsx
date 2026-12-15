"use client";

import { useEffect, useRef, useState } from "react";
import Giro from "@/components/shared/Giro";
import FiguraGirando from "@/components/sobre-mi/FiguraGirando";
import MeshGradient from "@/components/shared/MeshGradient";
import { CATEGORIAS } from "@/components/shared/proyectos";
import "./MenuFlotante.css";

// EL MENÚ QUE SE QUEDA ABAJO.
//
// Arriba del todo hay dos cosas con las que se navega: las tres casillas
// —sobre mí, el CV y contacto— y el montón de cápsulas. Las dos se quedan
// fuera de la pantalla en cuanto se baja un poco, y a partir de ahí la página
// no tiene ningún sitio al que ir: para cambiar de categoría hay que subir
// hasta arriba, elegir, y volver a bajar. Esto es esa misma navegación puesta
// al alcance de la mano, y aparece justo cuando la de arriba deja de verse.
//
// TRES DECISIONES QUE SE APARTAN DE LO PEDIDO, y por qué:
//
//  · LA FLECHA DE VOLVER ARRIBA VA DENTRO. Estaba pensada como otra pieza
//    flotando debajo, pero entonces en la esquina hay DOS cosas sueltas que se
//    parecen y no son lo mismo. Metida en la misma cápsula, abajo del todo,
//    sigue estando donde estaba y lo que flota es un solo objeto.
//  · ESTÁ EL CV. Lo de arriba son tres destinos y no dos, y dejar uno fuera
//    del único menú que acompaña a la página es dejarlo sin camino en cuanto
//    se baja. Si sobra, se quita esta línea de la lista y ya.
//  · LAS BURBUJAS LLEVAN EL NOMBRE AL LADO, no flotando por ahí. Siete esferas
//    de colores sin texto son siete adivinanzas, y puestas en abanico no hay
//    sitio para escribir nada que se lea. En fila, cada una con su nombre
//    pegado, se leen de un vistazo y la gracia la pone la entrada escalonada,
//    que es donde tiene que estar: en el movimiento, no en la colocación.
//
// Vive solo en la portada y no en el armazón de la web, porque lo que hace
// —abrir un panel que está más abajo en esta misma pantalla y colocar su
// cápsula— solo existe aquí. En una página de proyecto no habría nada que
// abrir.

// La figura troquelada dentro de cada esfera. Son las mismas de los discos de
// oficio, para que una burbuja y su tarjeta se reconozcan como lo mismo.
const FIGURA: Record<string, number> = {
  branding: 3, motion: 2, uiux: 4, "3d": 5, editorial: 1, fotografia: 6,
};

// QUIEN TIENE MARCA PROPIA LLEVA LA SUYA. Iberdrola no es un oficio sino un
// cliente, así que no tiene disco de oficio del que heredar una figura: tomaba
// prestado el trazo de Motion y era el único de los siete que no decía nada de
// sí mismo. Con su símbolo, la burbuja se reconoce antes de leer el nombre,
// que es justo para lo que sirve un símbolo.
//
// Va de RECORTE, igual que las figuras: el archivo oficial viene en blanco y
// aquí tiene que salir del color del papel, que cambia con el tema.
const SIMBOLO: Record<string, string> = {
  iberdrola: "/marca/iberdrola-simbolo.svg",
};

// Los colores del degradado del lanzador. Son cinco de los siete tonos de la
// casa: el botón que abre el portfolio entero lleva el portfolio entero
// encima. Cinco y no siete porque la malla mezcla de cinco en cinco, y más
// tonos en el mismo sitio no se leen como más variedad, se leen como gris.
const TONOS_MARCA = [217, 330, 32, 175, 262].map(h => `hsl(${h} 75% 56%)`);

type Props = {
  /** Si se enseña. Lo decide quien lo pone, que es quien sabe si lo de arriba
   *  sigue a la vista. */
  ver: boolean;
  lang: "es" | "en";
  /** Abrir una categoría: colocar su cápsula, abrir su panel y bajar a él. */
  onCategoria: (id: string) => void;
  /** Volver a casa o abrir uno de los dos paneles sueltos. */
  onPanel: (id: "home" | "about" | "contacto") => void;
  /** Cuál está abierto ahora, para marcarlo. */
  activo: string;
};

const ROTULOS = {
  es: { casa: "Inicio", about: "Sobre mí", contacto: "Contacto", abrir: "Ver categorías", cerrar: "Cerrar", arriba: "Volver arriba" },
  en: { casa: "Home", about: "About", contacto: "Contact", abrir: "See categories", cerrar: "Close", arriba: "Back to top" },
};

// Lo que tarda la retirada: el escalonado de las siete más la última en
// apagarse. Está aquí y en la hoja de estilos, y tienen que ir a la par: si
// este número fuera menor, la lista se quitaría del árbol con alguna todavía
// a medio irse.
const RETIRADA_MS = 470;

export default function MenuFlotante({ ver, lang, onCategoria, onPanel, activo }: Props) {
  const [abierto, setAbierto] = useState(false);
  // CERRAR TAMBIÉN DURA. Antes la lista se quitaba de golpe: se abría con un
  // gesto y se cerraba con un corte, que es la mitad de la animación. Mientras
  // dura la retirada la lista sigue puesta —`abierto` no ha cambiado— pero
  // marcada, que es lo que dispara el camino de vuelta.
  const [cerrando, setCerrando] = useState(false);
  const reloj = useRef<number | null>(null);
  const caja = useRef<HTMLDivElement>(null);
  const lanzador = useRef<HTMLButtonElement>(null);
  const t = ROTULOS[lang];

  const cerrar = () => {
    if (!abierto || cerrando) return;
    setCerrando(true);
    reloj.current = window.setTimeout(() => {
      setAbierto(false);
      setCerrando(false);
    }, RETIRADA_MS);
  };

  // Un temporizador vivo cuando el componente se va deja un cambio de estado
  // apuntando a algo que ya no existe.
  useEffect(() => () => { if (reloj.current) clearTimeout(reloj.current); }, []);

  // Se cierra al pulsar fuera y con Escape, y al cerrarse con Escape el foco
  // vuelve al botón que lo abrió: quien navega con el teclado no puede
  // quedarse con el foco en algo que acaba de desaparecer.
  useEffect(() => {
    if (!abierto) return;
    const fuera = (e: PointerEvent) => {
      if (!caja.current?.contains(e.target as Node)) cerrar();
    };
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") { cerrar(); lanzador.current?.focus(); }
    };
    document.addEventListener("pointerdown", fuera);
    document.addEventListener("keydown", tecla);
    return () => {
      document.removeEventListener("pointerdown", fuera);
      document.removeEventListener("keydown", tecla);
    };
  }, [abierto]);

  // Si el menú se va de la pantalla con las burbujas desplegadas, se cierran.
  // Volver a subir y encontrárselo abierto, tapando media portada, no es lo
  // que nadie dejó hecho.
  // Y aquí SIN retirada: no se está cerrando el menú, se está yendo entero.
  useEffect(() => { if (!ver) { setAbierto(false); setCerrando(false); } }, [ver]);

  // Al elegir, la lista se retira con su animación mientras la página ya baja
  // al panel: lo que se ha pedido no tiene por qué esperar a que se recoja el
  // menú.
  const elegirCategoria = (id: string) => { cerrar(); onCategoria(id); };

  return (
    // `data-abierto` se apaga en cuanto empieza la retirada y no al acabarla:
    // el aspa tiene que volver a ser la marca mientras las pastillas se van,
    // que es lo que cuenta que el botón ya ha hecho caso.
    <div className="mf" data-ver={ver} data-abierto={abierto && !cerrando} data-cerrando={cerrando} ref={caja}>
      {/* Aquí iba un velo que atenuaba la página al desplegar. Fuera: lo que
          se abre son siete pastillas con su propio fondo y su propio filo, que
          se leen igual de bien sin apagar lo de detrás, y oscurecer media
          portada para enseñar un menú es cobrar muy caro por poco. Cerrar al
          tocar fuera no se pierde con él —lo lleva el oyente de `pointerdown`
          de más arriba—, así que lo único que se va es el gris. */}

      <ul className={`mf-globos${cerrando ? " se-cierra" : ""}`} hidden={!abierto}>
        {CATEGORIAS.map((c, i) => (
          <li
            key={c.id}
            className="mf-globo"
            /* El retraso escalonado. Va AL REVÉS de la lista: la última de
               abajo es la que está pegada al botón, así que es la primera en
               salir y las demás van brotando hacia arriba desde ella. Al
               cerrar no hay vuelta atrás, desaparecen de golpe: cerrar es una
               decisión ya tomada y una retirada escalonada solo la hace
               esperar. */
            /* Y al cerrar, el orden contrario del contrario: se van desde la
               de arriba hacia la de abajo, que es deshacer el camino. */
            style={{
              ["--mf-i" as string]: CATEGORIAS.length - 1 - i,
              ["--mf-j" as string]: i,
            }}
          >
            <button type="button" className="mf-burbuja" data-activa={activo === c.id} onClick={() => elegirCategoria(c.id)}>
              <span className="mf-esfera">
                <MeshGradient
                  colores={[
                    `hsl(${c.hue} 70% 55%)`,
                    `hsl(${(c.hue + 38) % 360} 72% 62%)`,
                    `hsl(${(c.hue + 330) % 360} 65% 48%)`,
                  ]}
                  velocidadReposo={0.06}
                  velocidadHover={0.45}
                  suavizado={0.5}
                  escala={1.1}
                  selectorEscucha=".mf-burbuja"
                />
                {SIMBOLO[c.id] ? (
                  <span
                    className="mf-trazo mf-simbolo"
                    aria-hidden="true"
                    style={{
                      ["--mf-simbolo" as string]: `url(${SIMBOLO[c.id]})`,
                    }}
                  />
                ) : (
                  <FiguraGirando
                    n={FIGURA[c.id] ?? 1}
                    color="var(--background)"
                    vueltas={0}
                    /* Quieta: la esfera va fija en la pantalla, así que un
                       giro atado al scroll daría vueltas sola mientras la
                       página corre por detrás, que es justo lo que no hace el
                       disco de oficio del que esta burbuja es hermana. */
                    cinta={false}
                    className="mf-trazo"
                  />
                )}
              </span>
              <span className="mf-nombre"><Giro>{lang === "en" ? c.labelEn : c.label}</Giro></span>
            </button>
          </li>
        ))}
      </ul>

      <div className="mf-raya">
        {/* EL LANZADOR, ARRIBA Y A SANGRE. Su esfera mide lo que mide la
            cápsula y va pegada al filo de arriba, así que la tapa redonda de
            la cápsula ES la esfera: no hay un botón dentro de una caja, hay
            una caja que empieza siendo el botón. Por eso también es el único
            con color; los otros dos cuelgan de él. */}
        <button
          ref={lanzador}
          type="button"
          className="mf-lanzador"
          onClick={() => (abierto ? cerrar() : setAbierto(true))}
          aria-expanded={abierto}
          aria-label={abierto ? t.cerrar : t.abrir}
        >
          <MeshGradient
            colores={TONOS_MARCA}
            velocidadReposo={0.12}
            velocidadHover={0.5}
            suavizado={0.5}
            escala={1.2}
          />
          {/* Las dos caras van las dos puestas y se cruzan girando. Cambiar una
              por otra se vería como un parpadeo; girando, el botón cuenta que
              la X es el mismo botón al revés.
              La marca va de RECORTE y no de imagen: el archivo es negro y
              aquí tiene que verse del color del papel, igual que las figuras
              de la portada. */}
          <span className="mf-cara mf-cara-marca" aria-hidden="true" />
          <span className="mf-cara mf-cara-aspa">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </span>
        </button>

        {/* LA CASA. Arriba del todo la cabecera tiene el logo, que hace esto
            mismo; pero la cabecera se va con el scroll y este menú aparece
            justo cuando ella desaparece, así que es el relevo. */}
        <button type="button" className="mf-celda" data-activa={activo === "home"} onClick={() => onPanel("home")} aria-label={t.casa}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M3.6 10.6 12 4l8.4 6.6" />
            <path d="M5.8 12.3V19a1 1 0 0 0 1 1h10.4a1 1 0 0 0 1-1v-6.7" />
          </svg>
        </button>

        {/* Con su propia clase porque en el teléfono se esconde, y buscarlo
            por el rótulo habría atado la hoja de estilos al idioma. */}
        <button type="button" className="mf-celda mf-celda-about" data-activa={activo === "about"} onClick={() => onPanel("about")} aria-label={t.about}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="8" r="3.6" />
            <path d="M4.8 20a7.2 7.2 0 0 1 14.4 0" />
          </svg>
        </button>

        <button type="button" className="mf-celda" data-activa={activo === "contacto"} onClick={() => onPanel("contacto")} aria-label={t.contacto}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="3" y="5.5" width="18" height="13" rx="2.5" />
            <path d="M3.8 7.2 12 13l8.2-5.8" />
          </svg>
        </button>
      </div>

      {/* LA FLECHA, SUELTA Y EN SU PROPIA ESFERA. Estuvo un rato dentro de la
          cápsula y no es de allí: las otras tres llevan a un sitio de la
          página y esta deshace el camino. Separada se lee de un vistazo cuál
          es cuál. */}
      <button
        type="button"
        className="mf-arriba"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        aria-label={t.arriba}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <line x1="12" y1="19" x2="12" y2="5" />
          <polyline points="5 12 12 5 19 12" />
        </svg>
      </button>
    </div>
  );
}
