"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import LangText from "@/components/shared/LangText";
import Giro from "@/components/shared/Giro";
import { useLang } from "@/components/shared/useLang";
import RotuloGrande from "./RotuloGrande";
import MarcoHormigas from "@/components/shared/MarcoHormigas";
import MeshGradient from "@/components/shared/MeshGradient";
import { CATEGORIAS, PROYECTOS, rutaDe } from "@/components/shared/proyectos";
import FiguraGirando from "./FiguraGirando";
import NombreScript from "./NombreScript";
import FiguraTramada from "./FiguraTramada";
import { useEntrada } from "./entrada";
import { useParalaje, useRevelado } from "./useRevelado";
import "./Panel.css";

// LA PORTADA DE «SOBRE MÍ».
//
// Es lo primero que se abre al entrar en el sitio, así que su trabajo es que en
// diez segundos se sepa quién soy, qué hago y cómo escribirme. El texto largo
// —el de verdad, el de la carta— ya no vive aquí: se fue a /mas-sobre-mi, y
// desde aquí solo se enseña el resumen y la puerta.
//
// Se baja por ella en cinco tramos, y cada uno responde a una pregunta:
// quién soy, qué sé hacer, qué he hecho, con qué lo hago y cómo seguimos.

// Las figuras sueltas de la portada. Van a mano y no sorteadas: cada una está
// donde deja ver la foto, y una tirada al azar acabaría tapándome la cara una
// de cada tres visitas.
//
// DOS DETRÁS Y DOS DELANTE, que es lo que hace que la foto esté METIDA entre
// ellas y no pegada encima: con las cuatro detrás, el recorte flota; con las
// cuatro delante, tapan.
//
// Las vueltas son distintas y de signo contrario entre vecinas: con el mismo
// giro parecerían una sola pieza repetida dando vueltas a la vez.
// `acercar` y `escala` son lo que hace que la portada se mueva y no solo gire:
// al bajar, las cuatro se arriman al centro —cada una desde su lado, que lo
// averiguan solas— y dos crecen mientras las otras dos encogen. Si todas
// hicieran lo mismo sería un zoom; haciendo lo contrario, es profundidad.
//
// Y EN EL MÓVIL TAMBIÉN, a algo más de un cuarto. Allí estas dos cosas estaban
// apagadas y las figuras solo giraban, que es la mitad del movimiento y se
// notaba: la misma portada, plana. Enteras no caben —arrimarse ciento
// cincuenta píxeles es cruzar media pantalla, y crecer casi la mitad es salirse
// por el filo—, pero recortadas el gesto se lee igual y cabe.
//
// BAJÓ DE CUATRO DÉCIMAS A ALGO MÁS DE UN CUARTO, y no por el filo sino por la
// persona. Lo que hace `acercar` es llevar las cuatro figuras al centro de la
// pantalla, y en un teléfono el centro de la pantalla es la cara y el torso:
// cincuenta y seis píxeles de viaje sobre una portada de trescientos las
// dejaba a media bajada apiladas encima de él. A treinta y nueve se arriman lo
// justo para que se note que se mueven y se quedan en el aire que las rodea,
// que es donde tienen que estar.
const EN_ESTRECHO = 0.28;

// LA DE ARRIBA A LA IZQUIERDA SE ARRIMA MUCHO MENOS QUE LAS OTRAS. Es la
// única de las cuatro que con el viaje entero se metía ENTERA debajo del
// retrato —acaba entre sus filos y además va detrás, así que la trama se la
// come— y al final del recorrido había tres figuras y un hueco. Pero a cero
// tampoco: quieta solo gira, y eso no se lee como movimiento.
//
// CUARENTA, Y EL TOPE LO PONE LA PANTALLA ESTRECHA, no la ancha. El aire que
// le queda a su izquierda es el que sobra entre el retrato y el filo, y ese
// sobrante se encoge con la ventana: a 1400 caben sesenta de sobra, a 820 el
// retrato ya ocupa casi todo y con sesenta acababa encima del pelo. Cuarenta
// se nota en las dos.
const DETRAS = [
  { n: 3, vueltas: 0.6, clase: "sm-adorno-1", acercar: 40, escala: -0.34 },
  { n: 5, vueltas: -0.5, clase: "sm-adorno-2", acercar: 145, escala: 0.46 },
];
const DELANTE = [
  // Los cuatro trazos de la portada no se repiten ni en forma ni en color, y
  // los dos de delante son los más sueltos: el barrido largo y la rúbrica
  // ancha, que cruzan por encima de la foto sin tapar la cara.
  { n: 1, vueltas: 0.8, clase: "sm-adorno-3", acercar: 150, escala: 0.4 },
  { n: 4, vueltas: -1.0, clase: "sm-adorno-4", acercar: 130, escala: -0.3 },
];

// Lo que puedo hacer por ti. Son las categorías del portfolio menos Iberdrola,
// que no es una disciplina sino un cliente: en una lista de servicios estaría
// contestando a otra pregunta.
//
// Las tarjetas llevan SOLO EL TÍTULO. La explicación de cada oficio la tenían
// antes y sobraba: nadie contrata a un diseñador por leer la definición de
// «branding», y seis párrafos seguidos convertían el tramo en un folleto.
//
// `desliz` es cuánto se mueve cada una al bajar, en píxeles de punta a punta.
// Van alternando de signo para que la rejilla se descoloque sola en vez de
// subir en bloque.
const SERVICIOS: { id: string; figura: number; desliz: number; giro: number }[] = [
  { id: "branding",   figura: 3,  desliz: 76,  giro: -2.2 },
  { id: "motion",     figura: 2,  desliz: -58, giro: 1.6 },
  { id: "uiux",       figura: 4,  desliz: 96,  giro: -1.2 },
  { id: "3d",         figura: 5,  desliz: -82, giro: 2.4 },
  { id: "editorial",  figura: 1, desliz: 64,  giro: -1.8 },
  { id: "fotografia", figura: 6,  desliz: -70, giro: 1.2 },
];

// LA PARED, pieza a pieza.
//
// Es una lista escrita a mano y no la de proyectos filtrada, y por tres
// razones que antes se resolvían a parches:
//
//  · NO ESTÁN TODOS. Hay trabajos que en una pared no aportan y aquí
//    sencillamente no figuran.
//  · LA IMAGEN NO ES LA PORTADA. La portada está pensada para la TARJETA:
//    apaisada en 5:4 y con el nombre legible en pequeño. En una pared, donde
//    cada pieza se mira sola, muchos se enseñan mejor con otra toma, con un
//    vídeo o con varias fotos turnándose.
//  · CADA UNA CON SU PROPORCIÓN. El formato es el del archivo, no el que le
//    tocaría por su hueco: recortar un cartel para que entre en una casilla es
//    deshacer el encuadre que alguien eligió.
//
// `izq`, `alto` y `ancho` van en tanto por ciento del lienzo, que tiene una
// proporción fija: así la composición encoge entera, como una lámina, en vez
// de recolocarse y perder el dibujo. Las alturas se afinan MIDIENDO los
// solapes en el navegador, porque mover una pieza empuja a las de debajo y con
// dieciséis no hay manera de llevarlo en la cabeza.
type Muro = {
  ruta: string;
  /** Una card que no va a un proyecto sino a una CATEGORÍA entera. Abre su
   *  panel aquí mismo en vez de navegar, que es lo que hacen las cápsulas y
   *  los discos de oficio. La usa Iberdrola: eran tres trabajos sueltos en la
   *  pared y son un cliente con una docena, así que una card los recoge y la
   *  pared deja de contar tres veces lo mismo. */
  categoria?: string;
  /** Una imagen, un vídeo en bucle o varias fotos turnándose. Una de las tres. */
  foto?: string;
  video?: string;
  bucle?: string[];
  formato: string;
  /** Lo que viene recortado necesita algo detrás: sobre el papel del sitio
   *  flota, y en tema oscuro desaparece la mitad del dibujo. */
  fondo?: "negro" | "papel";
  /** Para lo que no puede ir a sangre. «pie» deja la imagen entera y apoyada
   *  en el borde de abajo: es para el recorte de la mano, que tiene que nacer
   *  del filo y no flotar. */
  encaje?: "pie";
  /** Un poco de acercamiento para comerse los bordes del archivo. El vídeo de
   *  Elysium trae una franja clara de un píxel arriba y abajo, y a sangre se
   *  ve como un filete blanco. */
  zoom?: number;
  izq: number;
  alto: number;
  ancho: number;
};

const PARED: Muro[] = [
  // La primera pieza del Wrapped abre la pared: es lo último que se ha hecho y
  // es lo que primero se ve. Va en vertical, como se hizo.
  { ruta: "/motion/spotify-wrapped", video: "/proyectos/spotify-wrapped/pieza-1.mp4", formato: "9 / 16", izq: 2, alto: 0, ancho: 26 },
  { ruta: "/motion/yelmo-cines", video: "/proyectos/yelmo-motion/cartel-vertical.mp4", formato: "720 / 1280", izq: 34, alto: 0, ancho: 28 },
  // El escaneo de una obra, el mismo clip que enseña la app funcionando en su
  // página. Ya estaba en el sitio, así que no pesa nada nuevo.
  // Elysium sube a la fila de arriba y el motion de El Arte del Miedo baja a
  // su hueco: los dos se cambian el sitio, cada uno con su formato.
  { ruta: "/3d/elysium", video: "/proyectos/elysium/logo.mp4", formato: "1 / 1", zoom: 1.06, izq: 68, alto: 0, ancho: 28 },
  // El vídeo de marca viene apaisado y aquí se pide de pie: `cover` recorta
  // por los lados, que en esta pieza es donde menos pasa nada.
  { ruta: "/branding/yelmo-cines", video: "/archivo/yelmo-brand.mp4", formato: "4 / 5", izq: 58, alto: 15, ancho: 36 },
  // El vídeo ya viene montado a la medida de la tarjeta, con su fondo y su
  // aire: va a sangre y sin encaje, que si no se encogería dentro de otro
  // margen y se pintaría un negro debajo del que ya trae.
  { ruta: "/branding/espacio-vacio", video: "/archivo/espacio-vacio-movil.mp4", formato: "660 / 900", izq: 4, alto: 34.9, ancho: 36 },
  // IBERDROLA ENTERO EN UNA CARD. Los doce trabajos del cliente se ven en su
  // panel, no aquí: tres piezas sueltas en la pared repetían el mismo verde
  // corporativo y contaban peor lo que es, que es una relación larga con una
  // marca y no tres encargos.
  //
  // Va en el vacío grande de la derecha, a la altura del móvil de Espacio
  // Vacío. Abajo quedaba justo encima de la app de Espacio Vacío y la tapaba
  // entera, que es lo que pasa cuando se mete una pieza en una pared ya
  // cerrada sin volver a medir los huecos.
  { ruta: "/iberdrola", categoria: "iberdrola", foto: "/archivo/iberdrola.webp", formato: "1 / 1", izq: 63, alto: 36.2, ancho: 32 },
  { ruta: "/branding/el-arte-del-miedo", foto: "/archivo/arte-del-miedo-cartel.webp", formato: "839 / 1100", izq: 36, alto: 49.7, ancho: 36 },
  { ruta: "/branding/sala-equis", bucle: [1, 2, 3, 4, 5].map(n => `/archivo/equix-${n}.webp`), formato: "1100 / 880", izq: 2, alto: 64, ancho: 32 },
  { ruta: "/fotografia/afiche-orquesta-tokio", video: "/archivo/tokio-cabaret.mp4", formato: "1070 / 744", izq: 56, alto: 64, ancho: 42 },
  { ruta: "/fotografia/galeria-orquesta-tokio", foto: "/covers/orquesta-tokio-fotos.webp", formato: "1000 / 800", izq: 6, alto: 72.1, ancho: 42 },
  // La web de Elysium, con los símbolos en movimiento de su propia página.
  { ruta: "/uiux/web-de-elysium", video: "/proyectos/elysium/simbolos-home-video.mp4", formato: "16 / 9", izq: 4, alto: 82.5, ancho: 44 },
  { ruta: "/uiux/espacio-vacio", foto: "/archivo/espacio-vacio-app.webp", formato: "817 / 1100", izq: 58, alto: 73.8, ancho: 34 },
  { ruta: "/uiux/el-arte-del-miedo", foto: "/covers/el-arte-del-miedo-app.webp", formato: "1000 / 800", izq: 6, alto: 90.3, ancho: 42 },
  // Y el proyecto de Elysium, con su cabecera recortada en cuadrado.
  { ruta: "/motion/el-arte-del-miedo", video: "/proyectos/el-arte-del-miedo-motion/ejemplo-01.mp4", formato: "400 / 700", izq: 4, alto: 15, ancho: 38 },];

// El nombre de cada pieza sale de la lista de proyectos, no se escribe aquí:
// si un día se renombra un trabajo, el texto alternativo se entera.
// LAS FIGURAS DE LA PARED, en los huecos y no pegadas a las piezas.
//
// Antes se colgaban de la esquina de algunas piezas, medio dentro y medio
// fuera. Funcionaba, pero las ponía donde ya había algo que mirar y dejaba
// vacíos los huecos de verdad, que en una pared tan suelta son la mitad del
// dibujo.
//
// Los sitios salen de MEDIR la pared: se recorre el lienzo buscando cuadrados
// libres y se coge el más holgado de cada franja. Puestos a ojo, el día que
// una pieza cambie de alto la figura se le queda encima.
//
// `izq` y `alto` son la esquina del hueco y `ancho` lo que ocupa la figura,
// todo en tanto por ciento del lienzo, como las piezas.
const ADORNOS_PARED: { n: number; izq: number; alto: number; ancho: number; vueltas: number; acercar?: number }[] =  [
  // Un trazo distinto en cada hueco, alternando lado al bajar. Las
  // coordenadas salen de MEDIR la pared ya montada: se busca el cuadrado que
  // no pisa ninguna pieza EN TODO SU RECORRIDO, no solo en reposo, porque al
  // bajar la figura se arrima treinta y cinco píxeles hacia el centro. Si
  // cambia el orden de PARED hay que volver a buscarlos.
  { n: 2, izq: 67.6, alto: 8.6, ancho: 12.5, vueltas: -0.7 },
  { n: 1, izq: 46, alto: 36.5, ancho: 12.5, vueltas: 0.6 },
  { n: 6, izq: 86.8, alto: 48.5, ancho: 12.5, vueltas: -0.8 },
  { n: 4, izq: 0, alto: 56.0, ancho: 12.5, vueltas: 0.9 },
  { n: 3, izq: 37.6, alto: 68.0, ancho: 12.5, vueltas: 1.0 },
  { n: 5, izq: 86.8, alto: 96.3, ancho: 12.5, vueltas: -1.1 },
];

// UNA PIEZA EN MOVIMIENTO DE LA PARED, QUE NO SE PIDE HASTA QUE HACE FALTA.
//
// Y esa es toda la razón de que exista en vez de un `<video autoplay>` a
// secas, que es lo que había. En la pared hay OCHO, y la pared vive dentro de
// un panel que al llegar a la portada ni siquiera está abierto: medido, se
// descargaban los ocho de golpe, dos megas y medio de vídeos que nadie está
// mirando, más de la mitad de todo lo que pesaba la portada. Y ocho vídeos
// descodificando a la vez en un móvil son un ventilador y una batería.
//
// Aquí el archivo ni se pide —`preload` a «none» y sin `src`— hasta que la
// pieza se acerca a la pantalla. Con el panel cerrado no se acerca nunca, así
// que no cuesta nada; al abrirlo, el observador se entera solo.
//
// Es el mismo patrón que el de las piezas de la página de motion (ver
// `proyectos/arte-del-miedo/Pieza.tsx`), y el margen de una pantalla por
// delante sale de allí: medido en un móvil, menos que eso daba tiempo a ver
// el hueco en negro bajando con el pulgar. Aquí no hace falta reservarle el
// sitio como allí, porque el hueco lo da la caja de fuera con su `--sm-formato`
// y no el archivo.
function VideoDeLaPared({ src }: { src: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const [pedido, setPedido] = useState(false);

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setPedido(true);
        obs.disconnect();
      },
      { rootMargin: "100% 0px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // El `play()` va en su propio efecto y DESPUÉS de poner el `src`: pedirlo en
  // el mismo paso en que se monta la fuente es pedírselo a un vídeo que
  // todavía no tiene nada que reproducir.
  useEffect(() => {
    if (!pedido) return;
    video.current?.play().catch(() => {
      // Si el navegador se niega —ahorro de datos, por ejemplo—, la pieza se
      // queda en su primer fotograma. No hay nada que rescatar.
    });
  }, [pedido]);

  return (
    // eslint-disable-next-line jsx-a11y/media-has-caption
    <video
      ref={video}
      src={pedido ? src : undefined}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden="true"
    />
  );
}

// LO QUE VA DENTRO DE UNA PIEZA, que es lo mismo la lleve un enlace o un
// botón: un vídeo mudo, una rueda de fotos o una imagen.
function Contenido({ pieza, titulo }: { pieza: Muro; titulo: string }) {
  // Mudo, en bucle y sin controles: en una pared esto es una imagen que se
  // mueve, no algo que se ponga y se quite. Y `playsInline` porque sin él iOS
  // lo abre a pantalla completa en cuanto arranca.
  if (pieza.video) return <VideoDeLaPared src={pieza.video} />;
  if (pieza.bucle) return <BucleDeFotos fotos={pieza.bucle} titulo={titulo} />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={pieza.foto} alt={titulo} loading="lazy" />;
}

const TITULOS: Record<string, string> = Object.fromEntries(
  CATEGORIAS.flatMap(cat =>
    (PROYECTOS[cat.id] ?? []).map(p => [rutaDe(cat.id, p.slug), p.title] as const)
  )
);

// Cuánto se mueve cada pieza de la pared al bajar. Son números grandes a
// propósito: con la pared tan suelta y tan separada, un vaivén de treinta
// píxeles no se ve. En negativo va al revés que la página.
const VAIVEN = [78, -58, 104, -86, 48];

// Y cuánto se descuelga cada ficha de programa. Aquí la regla es otra: banda
// corta y todas al mismo lado. Son quince fichas amontonadas y a dos dedos
// unas de otras, así que lo que en la pared es vaivén aquí sería que se
// pisaran. Cinco valores contra quince fichas y siete pasos de tamaño: los
// tres ciclos desencajan entre sí, que es lo que hace que no se vea ninguno.
const DERIVA_FICHAS = [30, 22, 34, 26, 18];

// LAS HERRAMIENTAS, con su logo de verdad.
//
// Antes eran dibujos monocromos míos —los que llevan las fichas de cada
// proyecto—, y en una rejilla de diez todos del mismo gris parecían el mismo
// icono repetido. Aquí el logo ES la ficha, así que va a su color.
//
// El orden no es alfabético ni por antigüedad: va por oficio. Primero lo que
// toco a diario para imagen fija, luego lo que mueve, luego lo que modela,
// luego lo que programa y al final lo que ayuda.
// `plato` es para los tres logos que vienen recortados, sin nada detrás. Los
// demás traen el suyo —los de Adobe su pastilla de color, Figma su cuadrado
// negro y otros tres un blanco ya pegado al archivo—, y esos tres flotaban
// sueltos sobre el papel mientras los otros diez se apoyaban en algo. Se lo
// pone la página.
const HERRAMIENTAS: { nombre: string; archivo: string; plato?: boolean }[] = [
  { nombre: "Photoshop", archivo: "photoshop" },
  { nombre: "Illustrator", archivo: "illustrator" },
  { nombre: "InDesign", archivo: "indesign" },
  { nombre: "Lightroom", archivo: "lightroom" },
  { nombre: "After Effects", archivo: "after-effects" },
  { nombre: "Premiere", archivo: "premiere" },
  { nombre: "Blender", archivo: "blender", plato: true },
  { nombre: "Cinema 4D", archivo: "cinema4d", plato: true },
  { nombre: "Daz Studio", archivo: "daz-studio" },
  { nombre: "Figma", archivo: "figma" },
  { nombre: "VS Code", archivo: "vscode", plato: true },
  { nombre: "GitHub", archivo: "github" },
  { nombre: "Stripo", archivo: "stripo" },
  { nombre: "Claude", archivo: "claude", plato: true },
  { nombre: "ChatGPT", archivo: "chatgpt" },
];

// Las proporciones del archivo. Una rueda de cinco formatos para que la pared
// no sea una cuadrícula de cuadrados: hay piezas cuadradas, verticales,
// apaisadas y alguna muy alta. Lo que ordena la pared no es la retícula, es
// que todas tengan el mismo ancho de columna y alturas distintas.
// VARIAS FOTOS TURNÁNDOSE EN UNA PIEZA, para los trabajos que son una serie y
// no una imagen. Se pintan todas y solo cambia cuál se ve: cambiando el `src`
// de una sola, la primera vuelta iría a tirones, porque cada archivo llegaría
// cuando le tocase.
//
// Con fundido y despacio, al revés que los retratos de la carta: allí son tres
// gestos de la misma cara y el corte seco se lee como movimiento; aquí son
// cinco sitios distintos y el corte sería un parpadeo.
function BucleDeFotos({ fotos, titulo }: { fotos: string[]; titulo: string }) {
  const [actual, setActual] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setActual(i => (i + 1) % fotos.length), 2600);
    return () => clearInterval(id);
  }, [fotos.length]);

  return (
    <span className="sm-bucle">
      {fotos.map((f, i) => (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          key={f}
          src={f}
          /* Solo la primera se nombra: son el mismo trabajo y leer cinco veces
             la misma descripción no añade nada. */
          alt={i === 0 ? titulo : ""}
          aria-hidden={i === 0 ? undefined : true}
          loading="lazy"
          data-visible={i === actual ? "" : undefined}
        />
      ))}
    </span>
  );
}

export default function PanelSobreMi({
  onCategoria,
  onContacto,
}: {
  /** Abrir una categoría del portfolio. Lo resuelve la home, que es quien manda
   *  sobre qué panel se ve. */
  onCategoria?: (id: string) => void;
  onContacto?: () => void;
}) {
  // El idioma suelto, además del LangText que se usa en el resto del panel:
  // los rótulos que giran letra a letra necesitan el texto crudo para poder
  // partirlo, y LangText devuelve ya elementos montados.
  const lang = useLang();
  const raiz = useRef<HTMLDivElement>(null);
  const portada = useRef<HTMLElement>(null);
  useRevelado(raiz);
  useParalaje(raiz);
  useEntrada(portada);

  return (
    <div className="sobremi-portada" ref={raiz}>
      {/* LA FLECHA DE «HAY MÁS ABAJO». Va clavada al filo de la ventana, no
          dentro de la portada: es un aviso de la pantalla, no una pieza de
          la composición. Y fuera de la sección porque esta se aísla —ver
          `isolation` en Panel.css— y ahí dentro no podría ponerse por
          encima del velo de abajo. Se va con la foto: en cuanto sube, la
          portada ya dice sola que la página sigue. */}
      <span className="sm-flecha" aria-hidden="true">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <line x1="12" y1="4" x2="12" y2="19" />
          <polyline points="6 13 12 19 18 13" />
        </svg>
      </span>

      {/* ── Quién soy ────────────────────────────────────────────────────── */}
      <section className="sm-portada" ref={portada}>
        {/* El nombre va ARRIBA DEL TODO y la foto le pisa la mitad de abajo.
            Para quien no ve la pantalla es texto normal y corriente. */}
        <h1 className="sm-nombre">
          <NombreScript />
        </h1>

        {DETRAS.map(a => (
          <FiguraGirando
            key={a.clase}
            n={a.n}
            vueltas={a.vueltas}
            acercar={a.acercar}
            escala={a.escala}
            enEstrecho={EN_ESTRECHO}
            className={`${a.clase} es-detras`}
          />
        ))}

        {/* La figura no se enseña tal cual: se dibuja a puntos, como la
            pantalla de un teléfono de los de antes. Ver FiguraTramada. */}
        <FiguraTramada
          className="sm-foto"
          src="/sobre-mi/figura-grande.webp"
          srcColor="/sobre-mi/figura-grande-color.webp"
          alt="Sergio, con gafas de sol y sacando la lengua"
          ancho={1268}
          alto={1103}
        />

        {DELANTE.map(a => (
          <FiguraGirando
            key={a.clase}
            n={a.n}
            vueltas={a.vueltas}
            acercar={a.acercar}
            escala={a.escala}
            enEstrecho={EN_ESTRECHO}
            className={`${a.clase} es-delante`}
          />
        ))}

        <div className="sm-saludo">
          <p className="sm-hola">
            <LangText es="Hola, soy" en="Hello I'm" />
          </p>
          <p className="sm-yo">Sergio</p>
          {/* En dos líneas, y el corte puesto a mano con `<br />`. Un salto
              escrito dentro de las comillas no parte nada: el navegador
              convierte cualquier salto o grupo de espacios en un espacio
              simple, y el texto sale seguido. */}
          <p className="sm-lema">
            {/* El espacio del final de la primera línea no sobra: sin él, al
                copiar la frase o al leerla en voz alta sale «fijándomeen». */}
            <LangText es="Me gano la vida fijándome " en="I make a living noticing " />
            <br />
            <LangText es="en lo que nadie ve." en="what nobody looks at." />
          </p>
        </div>
      </section>

      {/* ── El resumen y la puerta al texto largo ────────────────────────── */}
      <section className="sm-resumen" data-revelar>
        {/* En cuerpo grande y no en párrafo de lectura: es lo primero que se lee
            después de la foto, así que tiene que pesar lo mismo que ella.
            
            Y dice lo que SÉ HACER, no de dónde vengo. La historia personal
            —el niño que miraba las portadas— es buena y vive en el panel de
            «Sobre mí», pero quien llega aquí por un encargo necesita antes
            saber qué sale de trabajar conmigo.

            AQUÍ IBA UN BOTÓN de «Más sobre mí» que llevaba a esa carta. Se ha
            ido porque sobraba: la carta está ahora en la casilla de «Sobre
            mí», arriba, que es donde alguien que quiere saber quién eres va a
            mirar primero. Tenerla además escondida al final de la portada era
            pedir dos pasos —entrar en Sobre mí, bajar, pulsar otra vez— para
            llegar a lo que el primer botón ya prometía. */}
        <p className="sm-resumen-texto">
          <LangText
            es="Identidad, movimiento y producto. Hago que una idea se vea, se entienda y se recuerde, en ese orden."
            en="Identity, motion and product. I make an idea get seen, get understood and get remembered, in that order."
          />
        </p>
      </section>

      {/* ── Qué sé hacer ─────────────────────────────────────────────────── */}
      <section className="sm-seccion" data-revelar>
        <RotuloGrande es="¿Qué puedo hacer por ti?" en="What can I do for you?" />
        <div className="sm-servicios">
          {SERVICIOS.map((s, i) => {
            const cat = CATEGORIAS.find(c => c.id === s.id);
            if (!cat) return null;
            const tono = `hsl(${cat.hue} 70% 55%)`;
            return (
              <button
                key={s.id}
                type="button"
                className="sm-servicio"
                data-revelar
                data-paralaje={s.desliz}
                style={{
                  // El retraso escalonado hace que entren en cascada y no las
                  // seis de golpe; el giro es lo que las descoloca.
                  ["--sm-retraso" as string]: `${i * 70}ms`,
                  ["--sm-rot" as string]: `${s.giro}deg`,
                  ["--sm-tono" as string]: tono,
                  ["--sm-tono-claro" as string]: `hsl(${(cat.hue + 28) % 360} 78% 62%)`,
                }}
                onClick={() => onCategoria?.(s.id)}
              >
                {/* EL CARTÓN, con sus cuatro esquinas redondeadas y la banda
                    de color asomando por debajo. La banda no es una pieza: es
                    el fondo de la tarjeta entera, y el cartón la tapa menos
                    por abajo. Así el color se ve en las dos esquinas de abajo
                    y el cartón parece una lámina puesta encima. */}
                <span className="sm-servicio-carton">
                  {/* El disco: un degradado de verdad, en movimiento, con la
                      figura troquelada encima del color del cartón.
                      Troquelada de mentira —es la figura pintada del color
                      del fondo—, que da lo mismo a la vista y cuesta una
                      regla en vez de tres máscaras compuestas. */}
                  <span className="sm-servicio-disco">
                    <MeshGradient
                    colores={[tono, `hsl(${(cat.hue + 38) % 360} 72% 62%)`, `hsl(${(cat.hue + 330) % 360} 65% 48%)`]}
                    velocidadReposo={0.05}
                    velocidadHover={0.4}
                    suavizado={0.5}
                    escala={1.1}
                    selectorEscucha=".sm-servicio"
                  />
                    <FiguraGirando
                      n={s.figura}
                      color="var(--sm-carton)"
                      vueltas={0.5}
                      // Dentro de un disco recortado la cinta del navegador no
                      // vale: mediría respecto al disco. Ver FiguraGirando.
                      cinta={false}
                      className="sm-servicio-hueco"
                    />
                  </span>
                </span>

                {/* La banda del nombre, abajo y a sangre. */}
                <span className="sm-servicio-banda">
                  <Giro>{lang === "en" ? cat.labelEn : cat.label}</Giro>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* ── Qué he hecho ─────────────────────────────────────────────────── */}
      <section className="sm-seccion sm-seccion-archivo" data-revelar>
        <RotuloGrande es="Archivo visual" en="Visual archive" />

        <div className="sm-archivo">
          {PARED.map((pieza, i) => {
            const titulo = TITULOS[pieza.ruta] ?? "";
            return (
              // DOS CAJAS Y NO UNA. La de fuera es la que aparece —sube y se
              // aclara— y la de dentro la que se desliza con el scroll. Si
              // fueran la misma, las dos escribirían en `transform` y la
              // última en llegar borraría a la otra: fue el fallo que dejó
              // las rejillas quietas la primera vez.
              <div
                key={pieza.ruta}
                className="sm-pieza-caja"
                data-revelar
                style={{
                  left: `${pieza.izq}%`,
                  top: `${pieza.alto}%`,
                  width: `${pieza.ancho}%`,
                  // El escalonado, corto: con piezas tan separadas el retraso
                  // no se lee como cascada, solo como una llegando tarde.
                  ["--sm-retraso" as string]: `${(i % 3) * 60}ms`,
                }}
              >
                {/* Enlace si va a un proyecto, botón si abre una categoría:
                    lo segundo no navega a ninguna parte, cambia el panel de
                    esta misma página, y pintarlo como enlace prometería una
                    dirección que no existe. Dentro va lo mismo en los dos. */}
                {pieza.categoria ? (
                  <button
                    type="button"
                    onClick={() => onCategoria?.(pieza.categoria!)}
                    className="sm-pieza"
                    data-paralaje={VAIVEN[i % VAIVEN.length]}
                    style={{
                      ["--sm-formato" as string]: pieza.formato,
                      ["--sm-zoom" as string]: pieza.zoom ?? 1,
                    }}
                    aria-label={titulo}
                  >
                    <Contenido pieza={pieza} titulo={titulo} />
                  </button>
                ) : (
                  <Link
                    href={pieza.ruta}
                    className={`sm-pieza${pieza.fondo ? ` es-fondo-${pieza.fondo}` : ""}${
                      pieza.encaje ? ` es-encaje-${pieza.encaje}` : ""
                    }`}
                    data-paralaje={VAIVEN[i % VAIVEN.length]}
                    style={{
                      ["--sm-formato" as string]: pieza.formato,
                      ["--sm-zoom" as string]: pieza.zoom ?? 1,
                    }}
                    aria-label={titulo}
                  >
                    <Contenido pieza={pieza} titulo={titulo} />
                  </Link>
                )}
              </div>
            );
          })}

          {/* Las figuras, sueltas en los huecos. Sin enlace y sin nombre: son
              el aire de la pared, no una pieza más. */}
          {ADORNOS_PARED.map(a => (
            <FiguraGirando
              key={`${a.n}-${a.alto}`}
              n={a.n}
              vueltas={a.vueltas}
              /* Treinta y cinco y no setenta: ahora el desvío va entero en un
                 solo sentido, y a setenta dos de las figuras acababan encima
                 de un proyecto al final del recorrido. El trecho que recorren
                 es el mismo que antes; lo que ya no hacen es ir y volver. */
              acercar={a.acercar ?? 35}
              escala={0.35}
              className="sm-archivo-figura"
              style={{ left: `${a.izq}%`, top: `${a.alto}%`, width: `${a.ancho}%` }}
            />
          ))}
        </div>
      </section>

      {/* ── Con qué lo hago ──────────────────────────────────────────────── */}
      <section className="sm-seccion sm-seccion-util" data-revelar>
        <RotuloGrande es="Mis herramientas" en="My creative toolkit" />
        <div className="sm-herramientas">
          {HERRAMIENTAS.map((t, i) => (
            // Sin tarjeta y sin nombre: el logo se vale solo. Una caja
            // alrededor de un logo que YA es una pastilla era una pastilla
            // dentro de otra, y el nombre debajo repetía lo que el dibujo ya
            // dice.
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              key={t.nombre}
              className={`sm-herramienta${t.plato ? " es-plato" : ""}`}
              src={`/herramientas/${t.archivo}.webp`}
              alt={t.nombre}
              title={t.nombre}
              width={96}
              height={96}
              loading="lazy"
              data-revelar
              // LA DERIVA DE LAS FICHAS VA TODA HACIA EL MISMO LADO.
              // Antes tomaban el vaivén general, que alterna signo, y en un
              // montón tan apretado eso no es vaivén sino desgarro: dos
              // fichas vecinas se separaban cuarenta y siete píxeles y la de
              // abajo acababa tapando media cara de la de arriba. Con la
              // banda corta y el signo único el montón se descuelga entero y
              // respira por dentro, que es lo que se quería.
              data-paralaje={DERIVA_FICHAS[i % DERIVA_FICHAS.length]}
              style={{
                ["--sm-retraso" as string]: `${(i % 5) * 60}ms`,
                // El giro va aquí y no en el CSS porque es un número por
                // herramienta: la rueda de siete ángulos no casa con la de
                // cinco columnas, y ese desajuste es lo que impide que se vea
                // el patrón.
                ["--sm-rot" as string]: `${[-9, 6, -4, 11, -7, 4, -12][i % 7]}deg`,
              }}
            />
          ))}
        </div>
      </section>

      {/* ── Cómo seguimos ────────────────────────────────────────────────── */}
      <section className="sm-conectar" data-revelar>
        {/* El hilo de la caja, partido y en marcha. El mismo de la carta de
            «Más sobre mí»: va dibujado y no como borde del CSS porque un borde
            discontinuo no se puede poner a correr. */}
        <MarcoHormigas />

        <h2 className="sm-conectar-titulo">
          <LangText es="Lo bueno" en="Great things" />
          <br />
          <LangText es="empieza en equipo." en="begin together." />
        </h2>
        <p className="sm-conectar-texto">
          <LangText
            es="De una colaboración a una oportunidad nueva, vamos a hacer que pase algo que merezca la pena."
            en="From creative collaborations to new opportunities, let's make something meaningful happen."
          />
        </p>
        <button type="button" className="sm-boton es-grande" onClick={() => onContacto?.()}>
          <Giro>{lang === "en" ? "Let's connect" : "Hablemos"}</Giro>
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M5 12h13M12 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </section>
    </div>
  );
}
