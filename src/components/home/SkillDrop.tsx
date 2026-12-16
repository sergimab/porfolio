"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import type MatterTypes from "matter-js";
import BounceCards from "./BounceCards";
import MenuFlotante from "./MenuFlotante";
import DropcapTitle from "@/components/shared/DropcapTitle";
import Giro from "@/components/shared/Giro";
import PanelSobreMi from "@/components/sobre-mi/Panel";
import SobreMi from "./SobreMi";
import MarcoHormigas from "@/components/shared/MarcoHormigas";
import { seeded, paletaLegible, degradadoLegible, paletaClara, degradadoClaro, CAPSULE_DRIFT_SIZE, drift } from "@/components/shared/organico";
import MeshGradient from "@/components/shared/MeshGradient";
import { CATEGORIAS, PROYECTOS } from "@/components/shared/proyectos";
import { CAMINO_DE_PANEL, caminoDePanel } from "@/lib/rutas-panel";
import "./SkillDrop.css";

const skills = CATEGORIAS;

// EL PANEL AL QUE SE VUELVE, y el que se abre al llegar. La casa: el nombre,
// la foto, los oficios y la pared. Quien entra por primera vez no viene a
// escribir ni a leer una carta, viene a ver si hay algo que mirar.
//
// Se llamaba «about» y ahora se llama «home», que no es un cambio de nombre
// sino de reparto: «about» pasó a ser la carta larga, y lo que se enseña al
// llegar dejó de ser una sección para ser, sencillamente, la página.
//
// Está en una constante y no escrito en los dos sitios porque son dos: el que
// se abre al cargar y el que se recupera al quitar una cápsula de la zona. Al
// cambiarlo la primera vez solo se cambió uno, y quitar una cápsula seguía
// dejando a la vista el formulario de contacto.
const PANEL_DE_CASA = "home";
const projects = PROYECTOS;


// Un atajo de contacto: el disco con el icono del correo o del teléfono.
//
// DOS COMPORTAMIENTOS, Y NO POR CAPRICHO. Con ratón, acercarse ya es una
// intención y el disco se abre solo para enseñar el dato; ahí un menú sobraría,
// porque pulsar el enlace hace lo evidente. En el móvil no existe acercarse, y
// además pulsar un `tel:` llama de golpe, que no siempre es lo que se quiere:
// muchas veces lo que se busca es quedarse el número para pegarlo en otro
// sitio. Así que allí el disco abre un menú con las dos cosas.
//
// La frontera es la misma que la del CSS, 600, y se mira en el momento de
// pulsar y no al montar el componente: así no hay nada que arreglar si la
// ventana cambia de tamaño, y el servidor y el cliente pintan lo mismo.
function Atajo({
  tipo, valor, href, abierto, onAbrir, onCerrar, lang,
}: {
  tipo: "mail" | "tel";
  valor: string;
  href: string;
  abierto: boolean;
  onAbrir: () => void;
  onCerrar: () => void;
  lang: "es" | "en";
}) {
  const caja = useRef<HTMLDivElement>(null);
  const [copiado, setCopiado] = useState(false);

  // Se cierra al pulsar fuera y con Escape, que es lo que cualquiera espera de
  // algo que se ha abierto encima de la página.
  useEffect(() => {
    if (!abierto) return;
    const fuera = (e: PointerEvent) => {
      if (!caja.current?.contains(e.target as Node)) onCerrar();
    };
    const tecla = (e: KeyboardEvent) => { if (e.key === "Escape") onCerrar(); };
    document.addEventListener("pointerdown", fuera);
    document.addEventListener("keydown", tecla);
    return () => {
      document.removeEventListener("pointerdown", fuera);
      document.removeEventListener("keydown", tecla);
    };
  }, [abierto, onCerrar]);

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(valor);
      setCopiado(true);
      // Se cierra solo, pero no de inmediato: hay que darle tiempo a leer que
      // se ha copiado, que es la única señal de que ha pasado algo.
      setTimeout(() => { setCopiado(false); onCerrar(); }, 900);
    } catch {
      // Sin permiso para el portapapeles —o sin portapapeles— no queda nada que
      // hacer desde aquí, así que se deja el menú abierto con el dato a la
      // vista para poder copiarlo a mano.
    }
  };

  const etiqueta = tipo === "mail"
    ? (lang === "en" ? `Email: ${valor}` : `Correo: ${valor}`)
    : (lang === "en" ? `Phone: ${valor}` : `Teléfono: ${valor}`);

  const accion = tipo === "mail"
    ? (lang === "en" ? "Write an email" : "Escribir correo")
    : (lang === "en" ? "Call" : "Llamar");

  const copia = tipo === "mail"
    ? (lang === "en" ? "Copy email" : "Copiar correo")
    : (lang === "en" ? "Copy number" : "Copiar teléfono");

  return (
    <div className="contacto-atajo-caja" ref={caja}>
      <a
        className="contacto-atajo"
        href={href}
        aria-label={etiqueta}
        aria-haspopup="menu"
        aria-expanded={abierto}
        onClick={(e) => {
          // 560, el corte del sitio para el teléfono. Iba a 600 por su cuenta:
          // vive en JavaScript, así que se quedó fuera de la escala cuando se
          // unificaron los de las hojas de estilo.
          if (window.matchMedia("(max-width: 560px)").matches) {
            e.preventDefault();
            onAbrir();
          }
        }}
      >
        <span className="contacto-atajo-icono" aria-hidden="true">
          {tipo === "mail" ? (
            // Sobre: la solapa es una uve y no un triángulo relleno, para que
            // el icono pese lo mismo que el trazo del disco.
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect x="2.75" y="5.25" width="18.5" height="13.5" rx="2.5" />
              <path d="M4 7.5 12 13.2 20 7.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect x="6.5" y="2.75" width="11" height="18.5" rx="2.5" />
              <path d="M10.5 18.4h3" strokeLinecap="round" />
            </svg>
          )}
        </span>
        <span className="contacto-atajo-texto" aria-hidden="true">
          <span>{valor}</span>
        </span>
      </a>

      {abierto && (
        <div className="contacto-menu" role="menu">
          <button type="button" role="menuitem" onClick={() => { onCerrar(); window.location.href = href; }}>
            {accion}
          </button>
          <button type="button" role="menuitem" onClick={copiar}>
            {copiado ? (lang === "en" ? "Copied" : "Copiado") : copia}
          </button>
        </div>
      )}
    </div>
  );
}


// Qué banda le toca a una categoría: la oscura de siempre, o la clara de las
// que llevan el nombre en tinta. Sale de la lista de arriba, así que marcar una
// categoría con `claro` basta para que cambien a la vez el degradado, la malla
// del shader y el color del texto, sin que ninguno de los tres pueda quedarse
// atrás.
type Pinta = { claro?: boolean };
const pintura = (s: Pinta, hue: number, sat = 70) =>
  s.claro ? degradadoClaro(hue) : degradadoLegible(hue, sat);
const colores = (s: Pinta, hue: number, sat = 70) =>
  s.claro ? paletaClara(hue) : paletaLegible(hue, sat);
// EL NOMBRE VA EN BLANCO EN LAS SIETE, también sobre la banda clara. Es una
// decisión suya: sobre el naranja encendido el blanco da 2,7:1, por debajo del
// 4,5 de la norma, y es lo que se gana a cambio de que el color no tenga que
// oscurecerse hasta volverse marrón. Queda aquí escrito para que el día que
// alguien mida el contraste sepa que no es un descuido.
const tinta = () => "#fff";

// EL ANCHO A PARTIR DEL CUAL LA CAJA DEJA DE SER UNA COLUMNA. Es el mismo 700
// que usa la hoja de estilos para pasar la parrilla a una sola columna; con
// dos números distintos había una franja de pantallas donde el alto se
// calculaba como si la caja fuera ancha y la caja ya iba estrecha.
const MOVIL  = 700;
// En móvil la caja era CUADRADA, y a lo ancho de la pantalla eso son más de
// 330 px para siete cápsulas que se apilan abajo: sobraba la mitad de aire y
// empujaba la foto fuera de la pantalla. 250 deja sitio de sobra para las tres
// filas que se forman y recupera 80 px para lo que viene debajo.
const ALTO_MOVIL = 280;
const DZ_H   = 64;
const PILL_W = 140;
const PILL_H = 42;

export default function SkillDrop({ panelInicial }: { panelInicial?: string }) {
  const sceneRef     = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const panelRef     = useRef<HTMLDivElement>(null);
  const engineRef    = useRef<MatterTypes.Engine | null>(null);
  const runnerRef    = useRef<MatterTypes.Runner | null>(null);
  const renderRef    = useRef<MatterTypes.Render | null>(null);
  const pillsRef     = useRef<{ body: MatterTypes.Body; id: string }[]>([]);
  const draggedRef   = useRef<string | null>(null);
  const droppedRef   = useRef<string | null>(null);
  const resettingRef = useRef<boolean>(false);
  const genRef       = useRef<number>(0);
  const rafRef       = useRef<number>(0);
  const boxWRef      = useRef<number>(500);
  const boxHRef      = useRef<number>(500);

  const [boxH, setBoxH]           = useState<number>(500);
  const [pillPos, setPillPos]     = useState<{ id:string; x:number; y:number; angle:number }[]>([]);
  const [dropped, setDropped]     = useState<string | null>(null);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [isOver, setIsOver]       = useState(false);
  const [falling, setFalling]     = useState(false);
  const [lang, setLang]           = useState<"es"|"en">("es");
  // Oscuro de salida, como el atributo que trae el HTML. Ver layout.tsx.
  const [theme, setTheme]         = useState<"light"|"dark">("dark");
  // De salida, el panel que pide la ruta: entrando por /cv esto ya arranca en
  // «cv». Esperar al efecto dejaba un paso con la portada puesta, y en ese
  // paso el guardián de la dirección de abajo reescribía la barra a «/».
  const [selectedPanel, setSelectedPanel] = useState<string>(
    panelInicial ?? PANEL_DE_CASA,
  );
  // ¿SE HA SOLTADO YA LA CÁPSULA QUE VENÍA EN LA DIRECCIÓN? Mientras sigue
  // puesta, el `?cat=` de la barra dice la verdad y no se toca. En cuanto se
  // suelta deja de decirla, y entonces el que manda en la barra es el panel.
  //
  // Va en una referencia y no en un estado porque nada tiene que repintarse
  // al cambiar, y se marca al SOLTAR y no al leer el `?cat=`: leerlo pasa
  // montando la pantalla, y ahí el orden en que corren los efectos decide
  // quién llega antes; soltarla pasa porque alguien ha pulsado algo, que es
  // un momento sin ambigüedad.
  const catSoltada = useRef(false);
  // Dos maneras de elegir categoría: las cápsulas que se arrastran, y un menú
  // vertical corriente. Lo segundo no es un modo «de repuesto»: arrastrar pide
  // ratón, pulso y ver la pantalla, y hay quien no tiene las tres cosas. La
  // elección se recuerda, que quien la necesita la necesita siempre.
  const [modoLista, setModoLista] = useState(false);
  const cvIframeRef = useRef<HTMLIFrameElement>(null);
  const [cvHeight, setCvHeight] = useState(900);
  // El CV se ve agrandado en pantallas anchas. Su maqueta mide 780 px y el
  // panel casi 1000, así que sobraban cien píxeles de aire a cada lado y la
  // letra se quedaba pequeña de más. En vez de tocar el documento —que también
  // se imprime y se abre suelto—, se amplía desde fuera.
  const [cvZoom, setCvZoom] = useState(1);
  const [contactForm, setContactForm] = useState({ name: "", email: "", message: "" });
  // «Frenado» es un fallo aparte del genérico a propósito: ahí el consejo de
  // volver a intentarlo es justo el que no sirve, porque el servidor corta los
  // envíos seguidos durante una hora. Decir «algo ha fallado» cuando lo que
  // pasa es que has mandado cinco en un rato manda a la gente a repetir lo
  // único que tiene garantizado no funcionar.
  const [contactStatus, setContactStatus] = useState<"idle"|"sending"|"success"|"error"|"frenado">("idle");
  // Cuál de los dos atajos de contacto tiene el menú abierto, si alguno. Vive
  // aquí y no en cada atajo para que abrir uno cierre el otro: dos menús
  // abiertos a la vez se solaparían, que están a diez píxeles.
  const [atajoMenu, setAtajoMenu] = useState<"mail"|"tel"|null>(null);
  // La rejilla de arriba —casillas y cápsulas— y si ya se ha perdido de vista.
  // Es lo que enciende el menú de abajo. Ver MenuFlotante.
  const rejillaRef = useRef<HTMLDivElement>(null);
  const [lejosDeArriba, setLejosDeArriba] = useState(false);

  const handleContactSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    setContactStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(contactForm),
      });
      if (res.status === 429) return setContactStatus("frenado");
      if (!res.ok) throw new Error();
      setContactStatus("success");
      setContactForm({ name: "", email: "", message: "" });
    } catch {
      setContactStatus("error");
    }
  }, [contactForm]);

  useEffect(() => {
    if (dropped) setSelectedPanel(dropped);
  }, [dropped]);

  useEffect(() => {
    try {
      if (localStorage.getItem("skill-modo") === "lista") setModoLista(true);
    } catch {
      // Navegación privada o almacenamiento bloqueado: se queda en cápsulas.
    }
  }, []);

  const cambiarModo = () => {
    setModoLista(m => {
      try { localStorage.setItem("skill-modo", m ? "capsulas" : "lista"); } catch {}
      return !m;
    });
  };

  // Llegando con un panel pedido desde fuera: /cv, /sobre-mi, /contacto, o la
  // forma antigua /?panel=contacto.
  //
  // Va aparte del de las categorías porque no hay cápsula que colocar ni
  // parrilla que abrir: solo se cambia el panel y se baja hasta él.
  useEffect(() => {
    // Dos puertas, y la buena es la primera: la ruta propia (/cv) que la
    // página de arriba ya ha resuelto. El `?panel=` se sigue entendiendo
    // porque hay enlaces sueltos por ahí con esa forma, dentro y fuera.
    const panel =
      panelInicial ?? new URLSearchParams(window.location.search).get("panel");
    if (!panel || !["home", "about", "cv", "contacto"].includes(panel)) return;
    setSelectedPanel(panel);
    // Un respiro antes de bajar: el panel acaba de montarse y hasta que no
    // ocupa su sitio, bajar hasta él es bajar hasta donde estaba antes.
    const id = setTimeout(() => {
      panelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 120);
    return () => clearTimeout(id);
  }, [panelInicial]);

  // Y LA BARRA DE DIRECCIONES, AL DÍA.
  //
  // Cambiar de panel aquí dentro no es navegar: no se carga nada, solo se
  // enseña otra cosa. Pero la dirección se quedaba en «/» dijera lo que dijera
  // la pantalla, así que copiar el enlace estando en el currículum daba la
  // portada. Con `replaceState` la barra dice dónde estás sin recargar y sin
  // llenar el historial de pasos falsos: volver atrás sigue sacando de la web,
  // no paseando por los paneles.
  //
  // Se queda quieto mientras hay una categoría puesta: esas cuelgan de `?cat=`
  // y tienen su propio dueño; pisarlas aquí borraría la cápsula de la
  // dirección.
  useEffect(() => {
    if (dropped) return;
    // Una categoría abierta manda sobre esto: su dirección es `?cat=` y la
    // escribe quien la pone. Aquí solo se tocan los cuatro sitios propios.
    if (selectedPanel !== PANEL_DE_CASA && !(selectedPanel in CAMINO_DE_PANEL)) return;
    // EL `?cat=` SOLO MANDA MIENTRAS NADIE LO HA RECOGIDO. Al llegar desde la
    // página de un proyecto, la dirección trae la categoría y la cápsula
    // tarda un momento en encajarse: hasta que eso pasa, esto no puede tocar
    // la barra o borraría la categoría antes de que nadie la leyera.
    //
    // Pero una vez soltada, el que manda es el panel. Antes este corte no
    // distinguía las dos cosas y se quedaba para siempre: llegabas a
    // /?cat=iberdrola, le dabas a la equis y la pantalla volvía a la portada
    // mientras la barra seguía diciendo «iberdrola». Copiabas el enlace y
    // mandabas a alguien a Iberdrola en vez de a la portada, y recargando
    // volvía a abrirse la categoría que acababas de quitar.
    if (!catSoltada.current && new URLSearchParams(window.location.search).has("cat")) return;
    const camino = caminoDePanel(selectedPanel);
    if (window.location.pathname === camino && !window.location.search) return;
    window.history.replaceState(null, "", camino);
  }, [selectedPanel, dropped]);

  // PONER UNA CÁPSULA EN EL HUECO SIN ARRASTRARLA.
  //
  // Es lo mismo que hace el ratón al soltarla: la cápsula sale de la caja de
  // física —si siguiera allí se vería a la vez dentro del montón y encajada— y
  // se queda puesta como elegida. El panel lo cambia luego el efecto de
  // `dropped`, que ya estaba.
  //
  // Hay DOS maneras de llegar aquí sin arrastrar nada: entrando con
  // /?cat=iberdrola desde la página de un proyecto, y pulsando una tarjeta de
  // la pared de «Sobre mí». Antes solo la primera dejaba la cápsula puesta y la
  // segunda cambiaba el panel a secas, así que el hueco se quedaba vacío
  // enseñando los proyectos de una categoría que nada decía estar elegida.
  //
  // La espera es por si todavía no hay cápsula que mover: al cargar la página,
  // esto puede correr antes de que la física las haya creado.
  const colocarCapsula = useCallback(async (cat: string, sigueValiendo: () => boolean = () => true) => {
    for (let i = 0; i < 60 && sigueValiendo(); i++) {
      const pill = pillsRef.current.find(p => p.id === cat);
      if (pill && engineRef.current) {
        const { Composite } = await import("matter-js");
        Composite.remove(engineRef.current.world, pill.body);
        pillsRef.current = pillsRef.current.filter(p => p.id !== cat);
        droppedRef.current = cat;
        setDropped(cat);
        panelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
      await new Promise(r => setTimeout(r, 50));
    }
  }, []);

  // Arriving from a project page (e.g. /?cat=iberdrola): dock that category's
  // capsule in the drop zone (as if dropped), open its projects and scroll to them.
  useEffect(() => {
    const cat = new URLSearchParams(window.location.search).get("cat");
    if (!cat || !(cat in projects)) return;
    let cancelled = false;
    setSelectedPanel(cat);
    colocarCapsula(cat, () => !cancelled);
    return () => { cancelled = true; };
  }, [colocarCapsula]);

  // El ancho de la maqueta del CV: 780 de página y 20 de aire a cada lado. Es
  // lo que hay que llevar de un borde al otro del panel.
  const CV_ANCHO = 820;

  const medirCv = useCallback(() => {
    const el = cvIframeRef.current;
    const doc = el?.contentWindow?.document;
    if (!el || !doc) return;
    // El hueco de verdad, descontando el respiro de la caja: `clientWidth` lo
    // incluye, y con él la hoja se ampliaba hasta comerse ese margen.
    const caja = el.parentElement;
    if (!caja) return;
    const cs = getComputedStyle(caja);
    const panel =
      caja.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    // Solo se agranda, nunca se encoge: por debajo de su ancho natural la
    // maqueta ya se adapta sola y forzarla sería empeorarla. Y con tope, que
    // pasado cierto punto la letra se vuelve un cartel.
    const z = panel > CV_ANCHO ? Math.min(panel / CV_ANCHO, 1.3) : 1;
    setCvZoom(z);
    // EL AUMENTO, PUESTO DENTRO. El marco mide lo que mide el panel y es el
    // documento de dentro el que se dibuja grande. Así no hay ninguna lámina
    // transformada que el navegador tenga que recomponer en cada fotograma,
    // que es lo que hacía que esta página fuera a tirones en pantallas
    // grandes. Ver `.panel-cv iframe` en SkillDrop.css.
    const raiz = doc.documentElement;
    if (!raiz) return;

    // Y EL ANCHO DEL DOCUMENTO SE LE DICE A MANO, que si no Safari se lo
    // inventa. En las pantallas grandes la página entera se dibuja agrandada.
    // Al entrar en un marco, Chrome le da al documento de dentro el ancho sin
    // agrandar y lo agranda después; Safari le da el ancho YA AGRANDADO para
    // maquetar —en un hueco de 982 le dice 1218— pero luego solo enseña los
    // 982 primeros. Y como la hoja va centrada, lo que sobra se lo come el
    // borde derecho: ahí estaba el currículum cortado.
    //
    // No hace falta preguntar qué navegador es. Se le pone a la raíz el ancho
    // exacto que va a caber —el hueco dividido por el aumento, porque el
    // aumento lo multiplica otra vez al dibujar— y los dos navegadores acaban
    // maquetando sobre el mismo ancho. En Chrome es decirle lo que ya hacía.
    raiz.style.width = `${el.offsetWidth / z}px`;
    raiz.style.zoom = String(z);
    // SE MIDE EL CUERPO, NO LA RAÍZ. La raíz crece hasta llenar el hueco que
    // le damos al marco, así que preguntarle cuánto ocupa es preguntarle
    // cuánto le hemos dado: se contestaba a sí misma, y cada medida salía más
    // alta que la anterior hasta dejar medio metro de nada debajo de la hoja.
    // El cuerpo mide lo que hay dentro y nada más.
    //
    // Y LA MEDIDA SE TOMA AQUÍ, no dentro del actualizador: lo de dentro corre
    // más tarde, al pintar, y para entonces el marco puede estar ya navegando
    // a otra cosa —al cambiar de idioma o de tema se rehace entero— y su
    // documento haberse quedado en nada. Se leía allí y reventaba.
    const alto = doc.body?.scrollHeight;
    if (!alto) return;
    setCvHeight(alto);
  }, []);

  // CUÁNDO SE MIDE EL CURRÍCULUM: al cargar y al cambiar el ancho de la
  // ventana. Y ya está.
  //
  // Hubo aquí un vigilante que miraba el documento de dentro por si crecía
  // después de cargar —las letras vienen de fuera y hasta que no llegan el
  // texto está maquetado con otra—, y se quitó al comprobar que no tenía nada
  // que vigilar: el currículum no es un documento que fluya, es UNA HOJA DE
  // MEDIDAS FIJAS. Su `.page` mide 780 de ancho y su alto no se mueve ni
  // poniéndole la letra al doble. Lo único que cambia lo que ocupa en la
  // pantalla es el ancho del panel, que es lo que se escucha aquí.
  //
  // `fonts.ready` se queda, que cuesta nada y cubre el caso de que algún día
  // la hoja deje de ser fija.
  const engancharCv = useCallback(() => {
    medirCv();
    cvIframeRef.current?.contentWindow?.document.fonts?.ready.then(() => medirCv());
  }, [medirCv]);

  useEffect(() => {
    window.addEventListener("resize", medirCv);
    return () => window.removeEventListener("resize", medirCv);
  }, [medirCv]);


  useEffect(() => {
    const stored = localStorage.getItem("lang") as "es"|"en"|null;
    if (stored) setLang(stored);
    const onLang = (e: Event) => { const l = (e as CustomEvent).detail; if (l === "es" || l === "en") setLang(l); };
    window.addEventListener("langchange", onLang);
    return () => window.removeEventListener("langchange", onLang);
  }, []);

  useEffect(() => {
    const stored = localStorage.getItem("theme") as "light"|"dark"|null;
    if (stored) setTheme(stored);
    const onTheme = (e: Event) => { const t = (e as CustomEvent).detail; if (t === "light" || t === "dark") setTheme(t); };
    window.addEventListener("themechange", onTheme);
    return () => window.removeEventListener("themechange", onTheme);
  }, []);

  const getLabel = (skill: typeof skills[0]) => lang === "en" ? skill.labelEn : skill.label;

  const droppedSkill = skills.find(s => s.id === dropped);
  const draggedSkill = skills.find(s => s.id === draggedId);

  const startPhysics = useCallback(async (activeIds: string[], boxW: number, boxH: number) => {
    const myGen = ++genRef.current;
    const Matter = await import("matter-js");
    const { Engine, Render, Runner, Bodies, Body, Composite, Mouse, MouseConstraint, Events, Query } = Matter;

    // Bail out if a newer init started while we were awaiting the import
    // (e.g. rapid resize events) — avoids stacking multiple physics worlds.
    if (myGen !== genRef.current) return () => {};

    if (renderRef.current) { Matter.Render.stop(renderRef.current); renderRef.current.canvas.remove(); }
    if (runnerRef.current) Matter.Runner.stop(runnerRef.current);
    if (engineRef.current) Matter.Engine.clear(engineRef.current);
    cancelAnimationFrame(rafRef.current);

    const engine = Engine.create({ gravity: { x:0, y:0 }, positionIterations:6, velocityIterations:4 });
    engineRef.current = engine;

    const render = Render.create({
      element: sceneRef.current!,
      engine,
      options: { width: boxW, height: boxH, wireframes: false, background: "transparent" },
    });
    renderRef.current = render;

    const wo = { isStatic:true, render:{ fillStyle:"transparent", strokeStyle:"transparent", lineWidth:0 } };
    Composite.add(engine.world, [
      Bodies.rectangle(-25,       boxH/2,  50,      boxH*2,  wo),
      Bodies.rectangle(boxW+25,   boxH/2,  50,      boxH*2,  wo),
      Bodies.rectangle(boxW/2,    -25,     boxW*2,  50,      wo),
      Bodies.rectangle(boxW/2,    boxH+25, boxW*2,  50,      wo),
      // El mordisco del botón de cambio, arriba a la izquierda: es un muro más,
      // para que ninguna cápsula pueda esconderse detrás de él. Mide lo que el
      // botón cerrado; cuando se abre al pasar por encima es cosa de un
      // instante y ahí sí puede taparse algo.
      Bodies.rectangle(24,        23,      48,      46,      wo),
    ]);

    const activePills = skills.filter(s => activeIds.includes(s.id));
    const colW = boxW / 3;
    // Dónde nace cada cápsula: tres por fila, y las filas repartidas por el
    // alto que haya. El salto entre filas era de 150 px fijos, que en una caja
    // de 250 dejaba la tercera fila por debajo del suelo y las cápsulas
    // entraban empotradas unas en otras.
    const filas = Math.ceil(activePills.length / 3);
    const saltoY = Math.min(150, (boxH - DZ_H) / (filas + 0.5));
    const pillBodies = activePills.map((skill, i) => {
      const x = colW * (i % 3) + colW / 2;
      const y = saltoY * 0.6 + Math.floor(i / 3) * saltoY;
      const body = Bodies.rectangle(x, y, PILL_W, PILL_H, {
        restitution: 0.4, friction: 0, frictionAir: 0.012,
        chamfer: { radius: PILL_H / 2 },
        render: { fillStyle:"transparent", strokeStyle:"transparent", lineWidth:0 },
        label: skill.id,
      });
      Body.setAngle(body, (Math.random() - 0.5) * 0.3);
      Body.setVelocity(body, { x: (Math.random()-0.5)*2.5, y: (Math.random()-0.5)*2.5 });
      return { body, id: skill.id };
    });

    pillsRef.current = pillBodies;
    Composite.add(engine.world, pillBodies.map(p => p.body));

    const mouse = Mouse.create(render.canvas);

    // EL RATÓN, CORREGIDO POR LA ESCALA DE LA PÁGINA.
    //
    // En pantallas grandes el sitio se agranda con `zoom` (ver globals.css), y
    // matter-js no lo tiene en cuenta: para pasar de la posición del puntero a
    // la del mundo mezcla dos medidas que el zoom trata distinto. Toma el
    // desplazamiento contra `getBoundingClientRect`, que SÍ viene agrandado, y
    // lo divide por `clientWidth`, que NO. Con el sitio al 138% el lienzo mide
    // 687 por fuera y 498 por dentro, así que el clic aterrizaba un 38% más
    // allá de donde se había pulsado: las cápsulas no se dejaban coger, y las de
    // la derecha ni se alcanzaban.
    //
    // La escala del ratón es justo ese cociente, y con ella la cuenta vuelve a
    // cerrar. Se mide aquí y no se calcula desde el zoom a propósito: así vale
    // igual si mañana la página se agranda de otra manera, y en una pantalla
    // normal da 1 y no hace nada.
    const ajustarRaton = () => {
      const caja = render.canvas.getBoundingClientRect();
      const f = caja.width > 0 ? render.canvas.clientWidth / caja.width : 1;
      Mouse.setScale(mouse, { x: f, y: f });
    };
    ajustarRaton();
    // matter-js se apunta él solo a los eventos táctiles del lienzo y los corta
    // todos —llama a preventDefault en cada uno— para poder arrastrar cuerpos
    // con el dedo. Eso dejaba el panel como una trampa en el móvil: tocaras
    // donde tocaras, la página no rodaba. Aquí el táctil lo llevamos nosotros
    // —más abajo, distinguiendo si hay cápsula debajo o no—, así que se le
    // quitan esas tres escuchas y se queda solo con el ratón.
    const m = mouse as unknown as {
      element: HTMLElement;
      mousedown: EventListener;
      mousemove: EventListener;
      mouseup: EventListener;
      mousewheel: EventListener;
    };
    m.element.removeEventListener("touchstart", m.mousedown);
    m.element.removeEventListener("touchmove", m.mousemove);
    m.element.removeEventListener("touchend", m.mouseup);
    // Y lo mismo con la rueda del ratón: matter-js la escucha para hacer zoom y
    // la corta, así que con el cursor encima del panel la página se quedaba
    // clavada. Aquí no hay nada que ampliar; la rueda es de quien lee.
    m.element.removeEventListener("wheel", m.mousewheel);
    m.element.removeEventListener("mousewheel", m.mousewheel);
    m.element.removeEventListener("DOMMouseScroll", m.mousewheel);
    const mc = MouseConstraint.create(engine, {
      mouse,
      constraint: { stiffness: 0.15, render: { visible: false } },
    });
    Composite.add(engine.world, mc);
    render.mouse = mouse;

    Events.on(mc, "startdrag", (e: any) => {
      const id = e.body?.label ?? null;
      draggedRef.current = id;
      setDraggedId(id);
    });
    Events.on(mc, "enddrag", () => {
      draggedRef.current = null;
      setDraggedId(null);
      setIsOver(false);
    });

    const MAX_SPEED = 3;
    const physH   = boxH - DZ_H;
    const CLAMP_Y = physH - PILL_H / 2 - 2;

    Events.on(engine, "afterUpdate", () => {
      for (const { body } of pillsRef.current) {
        if (body.label !== draggedRef.current && body.position.y > CLAMP_Y) {
          Body.setPosition(body, { x: body.position.x, y: CLAMP_Y });
          Body.setVelocity(body, { x: body.velocity.x, y: Math.min(0, body.velocity.y) });
        }
        const v = body.velocity;
        const speed = Math.sqrt(v.x * v.x + v.y * v.y);
        if (speed > MAX_SPEED) {
          const scale = MAX_SPEED / speed;
          Body.setVelocity(body, { x: v.x * scale, y: v.y * scale });
        }
        if (Math.abs(body.angularVelocity) > 0.05) {
          Body.setAngularVelocity(body, body.angularVelocity * 0.85);
        }
      }
    });

    const releasePill = (id: string) => {
      const skill = skills.find(s => s.id === id);
      if (!skill) return;
      const x = boxW / 2 + (Math.random() - 0.5) * 100;
      const body = Bodies.rectangle(x, PILL_H / 2 + 4, PILL_W, PILL_H, {
        restitution: 0.4, friction: 0, frictionAir: 0.012,
        chamfer: { radius: PILL_H / 2 },
        render: { fillStyle:"transparent", strokeStyle:"transparent", lineWidth:0 },
        label: skill.id,
      });
      Body.setVelocity(body, { x: (Math.random()-0.5)*1.5, y: 1.5 });
      Composite.add(engine.world, body);
      pillsRef.current = [...pillsRef.current, { body, id: skill.id }];
    };

    // Suelta lo que el ratón tuviera agarrado, pase lo que pase.
    //
    // matter-js escucha el ratón EN EL CANVAS, así que si sueltas el botón
    // fuera de él —arrastrando una cápsula más abajo del recuadro, por
    // ejemplo— nunca se entera: se queda con el cuerpo agarrado y el botón
    // pulsado. El siguiente clic no agarra nada, porque para él ya está
    // arrastrando; y el de después sí, porque su mouseup por fin llega dentro.
    // De ahí el "al primer clic no va y al segundo sí".
    //
    // Esto va colgado de la VENTANA, que es donde el navegador entrega el
    // mouseup siempre, y deshace el agarre a mano.
    const soltarRaton = () => {
      // Los tipos de matter-js declaran estos campos como no nulos, pero la
      // librería los pone a null justo aquí: es su forma de decir "no hay nada
      // agarrado". Se afloja el tipo en vez de inventar un cuerpo vacío.
      const constraint = mc.constraint as unknown as Record<string, unknown>;
      constraint.bodyB = null;
      constraint.pointB = null;
      (mc as unknown as Record<string, unknown>).body = null;
      mouse.button = -1;
    };

    const checkDrop = () => {
      soltarRaton();
      const id = draggedRef.current;
      draggedRef.current = null;
      setDraggedId(null);
      setIsOver(false);
      if (!id) return;
      const pill = pillsRef.current.find(p => p.id === id);
      if (!pill) return;
      if (pill.body.position.y > physH - PILL_H / 2) {
        Composite.remove(engine.world, pill.body);
        pillsRef.current = pillsRef.current.filter(p => p.id !== id);
        // If another capsule is mid-release (X button / panel switch), its own
        // handleReset already owns returning it — don't release it a second time.
        if (droppedRef.current && droppedRef.current !== id && !resettingRef.current) {
          releasePill(droppedRef.current);
        }
        droppedRef.current = id;
        setDropped(id);
      }
    };

    const checkOver = () => {
      if (!draggedRef.current) { setIsOver(false); return; }
      const pill = pillsRef.current.find(p => p.id === draggedRef.current);
      setIsOver(pill ? pill.body.position.y > physH - PILL_H / 2 : false);
    };

    // Custom touch drag — directly moves matter-js bodies (bypasses MouseConstraint for touch)
    const canvas = render.canvas;
    let touchBody: MatterTypes.Body | null = null;
    let touchOffsetX = 0;
    let touchOffsetY = 0;

    const canvasPos = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      const scaleX = boxW / rect.width;
      const scaleY = boxH / rect.height;
      return { x: (clientX - rect.left) * scaleX, y: (clientY - rect.top) * scaleY };
    };

    const onTouchStart = (e: TouchEvent) => {
      const t = e.touches[0];
      const pos = canvasPos(t.clientX, t.clientY);
      const found = Query.point(pillsRef.current.map(p => p.body), pos);
      const hit = found[0] ?? null;
      // Sin cápsula debajo, el dedo no es para arrastrar: se le deja al
      // navegador para que la página ruede. Cortar el gesto aquí dejaba el
      // panel como una trampa en el móvil —se tocaba el hueco entre cápsulas y
      // la página se quedaba clavada—.
      if (!hit) return;
      e.preventDefault();
      touchBody = hit;
      touchOffsetX = pos.x - hit.position.x;
      touchOffsetY = pos.y - hit.position.y;
      Body.setVelocity(hit, { x: 0, y: 0 });
      Body.setAngularVelocity(hit, 0);
      draggedRef.current = hit.label;
      setDraggedId(hit.label);
    };

    const onTouchMove = (e: TouchEvent) => {
      // Solo se corta el desplazamiento mientras se lleva una cápsula en el
      // dedo; si no, el gesto es de la página.
      if (!touchBody) return;
      e.preventDefault();
      const t = e.touches[0];
      const pos = canvasPos(t.clientX, t.clientY);
      Body.setPosition(touchBody, { x: pos.x - touchOffsetX, y: pos.y - touchOffsetY });
      Body.setVelocity(touchBody, { x: 0, y: 0 });
      checkOver();
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (touchBody) e.preventDefault();
      touchBody = null;
      // En táctil no hay "salir con el ratón": si un toque llega a disparar un
      // mousemove sintético, la cápsula se quedaría encendida para siempre.
      setHoveredId(null);
      checkDrop();
    };

    // Hover: qué cápsula hay bajo el cursor. Hay que preguntárselo al motor
    // de física, no al DOM, porque las cápsulas que se ven son divs con
    // pointer-events desactivado —sus posiciones las manda matter-js— y quien
    // recibe el ratón es el canvas. Query.point hace justo eso: qué cuerpo
    // ocupa ese punto.
    const onHover = (e: MouseEvent) => {
      const pos = canvasPos(e.clientX, e.clientY);
      const found = Query.point(pillsRef.current.map(p => p.body), pos);
      setHoveredId(found[0]?.label ?? null);
    };
    const onLeaveCanvas = () => setHoveredId(null);
    canvas.addEventListener("mousemove", onHover);
    canvas.addEventListener("mouseleave", onLeaveCanvas);

    canvas.addEventListener("touchstart", onTouchStart, { passive: false });
    canvas.addEventListener("touchmove",  onTouchMove,  { passive: false });
    canvas.addEventListener("touchend",   onTouchEnd,   { passive: false });

    window.addEventListener("mouseup",   checkDrop);
    window.addEventListener("mousemove", checkOver);

    Render.run(render);
    const runner = Runner.create();
    runnerRef.current = runner;
    Runner.run(runner, engine);

    const tick = () => {
      setPillPos(pillsRef.current.map(({ body, id }) => ({
        id, x: body.position.x, y: body.position.y, angle: body.angle,
      })));
      rafRef.current = requestAnimationFrame(tick);
    };
    tick();

    return () => {
      canvas.removeEventListener("mousemove", onHover);
      canvas.removeEventListener("mouseleave", onLeaveCanvas);
      canvas.removeEventListener("touchstart", onTouchStart);
      canvas.removeEventListener("touchmove",  onTouchMove);
      canvas.removeEventListener("touchend",   onTouchEnd);
      window.removeEventListener("mouseup",   checkDrop);
      window.removeEventListener("mousemove", checkOver);
    };
  }, []);

  // Init physics once container is measured
  useEffect(() => {
    if (!containerRef.current) return;
    let cleanup: (() => void) | undefined;

    const init = (w: number) => {
      const h = window.innerWidth <= MOVIL ? ALTO_MOVIL : Math.round(w * 0.65);
      boxWRef.current = w;
      boxHRef.current = h;
      setBoxH(h);
      const activeIds = skills.map(s => s.id).filter(id => id !== droppedRef.current);
      startPhysics(activeIds, w, h).then(fn => { cleanup = fn; });
    };

    const ro = new ResizeObserver(entries => {
      const w = Math.floor(entries[0].contentRect.width);
      if (w > 0 && w !== boxWRef.current) {
        cleanup?.();
        init(w);
      }
    });
    ro.observe(containerRef.current);
    init(containerRef.current.offsetWidth || 500);

    return () => { ro.disconnect(); cleanup?.(); cancelAnimationFrame(rafRef.current); };
  }, [startPhysics]);

  // LA PESTAÑA SE RECOGE ANTES DE QUE LA CÁPSULA SE VAYA. Si se quitan a la vez
  // el gesto se pierde: desaparecen dos cosas de golpe y no se ve que una
  // estuviera metida debajo de la otra. Primero vuelve a esconderse bajo la
  // cápsula y, acabado eso, la cápsula cae al muro.
  const [recogiendo, setRecogiendo] = useState(false);

  // LAS DOS COSAS A LA VEZ. Antes la pestaña se recogía primero y la cápsula
  // esperaba a que terminara para irse: eran dos gestos seguidos para una
  // sola acción, y se notaba el tiempo muerto. Ahora al pulsar la equis
  // arranca todo junto —la pestaña se mete mientras la cápsula cae— y la
  // pestaña se va con ella porque viaja dentro del mismo grupo.
  const esconderYQuitar = () => {
    if (recogiendo) return;
    setRecogiendo(true);
    setSelectedPanel(PANEL_DE_CASA);
    handleReset();
  };

  const handleReset = async () => {
    const id = dropped;
    if (!id || resettingRef.current) return;
    resettingRef.current = true;
    // Aquí se suelta la cápsula, y es el único sitio donde eso pasa: tanto si
    // la quitas con la equis como si te vas a otro panel con ella puesta. A
    // partir de ahora el `?cat=` de la barra ya no describe la pantalla.
    catSoltada.current = true;
    // Keep droppedRef pointing at this id for the whole animation, so a
    // resize-triggered physics re-init still excludes it (it isn't back
    // in the floating set yet) — only clear it once the pill actually returns.
    setFalling(true);
    await new Promise(r => setTimeout(r, 480));

    const Matter = await import("matter-js");
    const { Bodies, Body, Composite } = Matter;
    const engine = engineRef.current;
    if (!engine) { resettingRef.current = false; return; }

    const skill = skills.find(s => s.id === id)!;
    const boxW = boxWRef.current;
    void boxHRef.current;
    const x = boxW / 2 + (Math.random() - 0.5) * 100;
    const body = Bodies.rectangle(x, PILL_H / 2 + 4, PILL_W, PILL_H, {
      restitution: 0.4, friction: 0, frictionAir: 0.012,
      chamfer: { radius: PILL_H / 2 },
      render: { fillStyle:"transparent", strokeStyle:"transparent", lineWidth:0 },
      label: skill.id,
    });
    Body.setVelocity(body, { x: (Math.random()-0.5)*1.5, y: 1.5 });
    Composite.add(engine.world, body);
    pillsRef.current = [...pillsRef.current, { body, id: skill.id }];

    setFalling(false);
    // La pestaña vuelve a su estado de reposo aquí y no antes: mientras la
    // cápsula cae sigue recogiéndose con ella.
    setRecogiendo(false);
    if (droppedRef.current === id) droppedRef.current = null;
    setDropped(prev => (prev === id ? null : prev));
    resettingRef.current = false;
  };

  // If the user navigates to another panel (About/CV/Contact) while a skill
  // capsule is still docked in the drop zone, release it back into the box.
  useEffect(() => {
    if (dropped && selectedPanel !== dropped) {
      handleReset();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedPanel]);

  // ¿SIGUE A LA VISTA LO DE ARRIBA? De eso depende que aparezca el menú de
  // abajo, y se pregunta por el sitio que ocupan las dos cosas con las que se
  // navega —las tres casillas y el montón de cápsulas—, que es la rejilla
  // entera. Con un observador y no con un número de píxeles: el alto de esa
  // rejilla cambia con la ventana y con el idioma, así que cualquier umbral
  // escrito a mano estaría mal en casi todas las pantallas.
  // VOLVER A CASA DESDE EL LOGO DE LA CABECERA.
  //
  // El logo es un enlace a «/» y desde cualquier otra página hace lo suyo.
  // Estando YA en «/» no hace nada: el navegador no recarga una dirección que
  // es la que tiene puesta, así que el panel abierto se quedaría abierto.
  // Allí el logo avisa por este aviso, y lo que vuelve a casa es esto.
  useEffect(() => {
    const aCasa = () => {
      setSelectedPanel(PANEL_DE_CASA);
      window.scrollTo({ top: 0, behavior: "smooth" });
    };
    window.addEventListener("ir-a-casa", aCasa);
    return () => window.removeEventListener("ir-a-casa", aCasa);
  }, []);

  useEffect(() => {
    const rejilla = rejillaRef.current;
    if (!rejilla) return;
    if (typeof IntersectionObserver === "undefined") return;
    const obs = new IntersectionObserver(
      ([e]) => setLejosDeArriba(!e.isIntersecting && e.boundingClientRect.top < 0),
      { threshold: 0 }
    );
    obs.observe(rejilla);
    return () => obs.disconnect();
  }, []);

  // On mobile, jump down to the panel content when a tile is tapped —
  // it lives below the fold otherwise.
  const scrollToPanel = () => {
    if (window.innerWidth <= 768) {
      requestAnimationFrame(() => {
        panelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  };

  // ABRIR UNA CASILLA, Y CERRARLA SI YA ESTABA ABIERTA.
  //
  // Pulsar lo que ya está puesto no puede no hacer nada: quien lo hace está
  // pidiendo salir de ahí, igual que al pulsar la pestaña en la que ya estás.
  // Antes el CV y contacto no tenían puerta de salida propia —para dejar de
  // verlos había que entrar en OTRA cosa—, así que el botón hacía la mitad de
  // su trabajo.
  //
  // Y SIEMPRE SE VUELVE A CASA, nunca al panel anterior. Un botón que a veces
  // te deja en un sitio y a veces en otro, según por dónde hayas pasado, no
  // se puede aprender; este siempre te deja en el mismo.
  const abrirPanel = (id: string) => {
    const destino = selectedPanel === id ? PANEL_DE_CASA : id;
    setSelectedPanel(destino);
    // La casa sube del todo, en cualquier pantalla: volver a casa no es abrir
    // una sección más abajo, es empezar otra vez. Lo demás baja al panel solo
    // en el móvil, que es donde queda fuera de la vista.
    if (destino === PANEL_DE_CASA) window.scrollTo({ top: 0, behavior: "smooth" });
    else scrollToPanel();
  };

  // LO QUE PIDE LA HAMBURGUESA DE LA CABECERA.
  //
  // Aquí los destinos no son páginas sino paneles de esta misma pantalla,
  // así que la cabecera no puede llegar a ellos cambiando la dirección: el
  // navegador no recarga «/» estando ya en «/». Avisa por este evento y lo
  // que hace falta es exactamente lo que hacía el menú de abajo, que son las
  // dos funciones de siempre.
  useEffect(() => {
    const pedido = (e: Event) => {
      const { tipo, id } = (e as CustomEvent<{ tipo: "cat" | "panel"; id: string }>).detail ?? {};
      if (!id) return;
      if (tipo === "cat") colocarCapsula(id);
      else abrirPanel(id);
    };
    window.addEventListener("menu-sitio", pedido);
    return () => window.removeEventListener("menu-sitio", pedido);
  }, [colocarCapsula, abrirPanel]);

  return (
    <div className="skill-drop">
      <div className="skill-grid" ref={rejillaRef}>

        {/* "Sobre mí / Redes / CV" — first in DOM → top on mobile.
            height es dinámico (JS iguala ambas cajas); el resto en CSS. */}
        <div className="box-soon" style={{ height:`${boxH}px` }}>
          {/* Sobre mí — selects the "about" panel below */}
          <a
            href="#"
            className="panel-btn panel-btn-tile"
            data-active={selectedPanel === "about"}
            onClick={(e) => { e.preventDefault(); abrirPanel("about"); }}
          >
            <span className="panel-btn-label">
              <Giro>{lang==="en" ? "About me" : "Sobre mí"}</Giro>
            </span>
          </a>

          {/* CV — selects the "cv" panel below */}
          <a
            href="#"
            className="panel-btn panel-btn-tile"
            data-active={selectedPanel === "cv"}
            onClick={(e) => { e.preventDefault(); abrirPanel("cv"); }}
          >
            <span className="panel-btn-label"><Giro>CV</Giro></span>
          </a>

          {/* Contacto — selected by default */}
          <a
            href="#"
            className="panel-btn panel-btn-tile"
            data-active={selectedPanel === "contacto"}
            onClick={(e) => { e.preventDefault(); abrirPanel("contacto"); }}
          >
            <span className="panel-btn-label">
              <Giro>{lang==="en" ? "Contact" : "Contacto"}</Giro>
            </span>
          </a>
        </div>

        {/* Skills box — shown first (left) on desktop */}
        <div className={`box-skills${modoLista ? " es-lista" : ""}`} ref={containerRef} style={{ height:`${boxH}px` }}>
          {/* El lienzo de física se queda montado siempre, también en modo
              lista: desmontarlo obligaría a rehacer el mundo entero al volver,
              y ahí no se ve nada —las cápsulas son HTML, no dibujo—. */}
          <div ref={sceneRef} className="skill-scene" />

          <button type="button" className="skill-cambio" onClick={cambiarModo}>
            {/* Dos flechas en sentidos contrarios: el signo de «cambiar a la
                otra forma», que es lo que hace. */}
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 8h13" />
              <polyline points="13.5 4.5 17 8 13.5 11.5" />
              <path d="M20 16H7" />
              <polyline points="10.5 12.5 7 16 10.5 19.5" />
            </svg>
            <span className="skill-cambio-texto">
              <Giro>{modoLista
                ? (lang==="en" ? "Capsules" : "Cápsulas")
                : (lang==="en" ? "Simple menu" : "Menú simple")}</Giro>
            </span>
          </button>

          {modoLista && (
            <ul className="skill-lista">
              {/* De más proyectos a menos: la lista es para ir al grano, así que
                  arriba lo que más hay que enseñar. Los empates mantienen el
                  orden de las cápsulas. */}
              {[...skills]
                .sort((a, b) => (projects[b.id]?.length ?? 0) - (projects[a.id]?.length ?? 0))
                .map(skill => (
                <li key={skill.id}>
                  <button
                    type="button"
                    /* El degradado de CSS se queda DEBAJO como red: si el
                       navegador no da WebGL, el botón sigue pintándose del color
                       de su categoría, solo que sin el fluido. */
                    style={{
                      ["--fila-color" as string]: pintura(skill, skill.hue),
                      ["--fila-tinta" as string]: tinta(),
                      ["--fila-medida" as string]: CAPSULE_DRIFT_SIZE,
                      ...drift(skill.id),
                    }}
                    data-activa={selectedPanel === skill.id}
                    onClick={() => { setSelectedPanel(skill.id); scrollToPanel(); }}
                  >
                    {/* La malla, calculada en el shader. Los colores son los de
                        la categoría; la casilla activa va encendida sin ratón,
                        que es la única manera de que se note en un móvil. */}
                    <MeshGradient
                      colores={colores(skill, skill.hue)}
                      encendido={selectedPanel === skill.id}
                      /* Cero en reposo: la casilla apagada no se ve —el lienzo
                         está a opacidad 0—, así que además de invisible se
                         queda parada y no gasta fotogramas. */
                      velocidadReposo={0}
                      velocidadHover={0.45}
                      suavizado={0.5}
                      escala={1.0}
                    />
                    <span className="mesh-encima"><Giro>{getLabel(skill)}</Giro></span>
                  </button>
                </li>
              ))}
            </ul>
          )}

          {!modoLista && (<>

          {pillPos.map(({ id, x, y, angle }) => {
            const skill = skills.find(s => s.id === id);
            if (!skill) return null;
            const isDragged = id === draggedId;
            // El hover se pinta igual que el arrastre: relleno de color con su
            // degradado en movimiento, texto en blanco y sin borde ni aro. Lo
            // que NO comparte es la levitación, que sigue solo al arrastre: la
            // cápsula sobre la que pasas el ratón sigue flotando como las demás.
            const encendida = isDragged || id === hoveredId;

            const levitateDur   = 3 + seeded(id, 7) * 2.2;
            const levitateDelay = -(seeded(id, 13) * levitateDur);
            const trimDur       = 7 + seeded(id, 29) * 5;
            const trimDelay     = -(seeded(id, 41) * trimDur);

            return (
              <div key={id} style={{
                position:"absolute", left:x, top:y,
                transform:`translate(-50%,-50%) rotate(${angle}rad)`,
                width:`${PILL_W}px`, height:`${PILL_H}px`,
                pointerEvents:"none", userSelect:"none",
              }}>
                <div style={{
                  position:"relative", width:"100%", height:"100%",
                  animation: isDragged ? undefined : `capsuleLevitate ${levitateDur}s ease-in-out ${levitateDelay}s infinite`,
                }}>
                  <div
                    /* La cápsula se arrastra, así que es un div y no un
                       botón: el rótulo que gira necesita este enganche para
                       saber que aquí también hay algo con lo que se hace algo.
                       Ver Giro.css. */
                    data-giro=""
                    style={{
                    position:"relative",
                    // El recorte de la píldora. Es esto lo que le da la forma al
                    // lienzo del degradado, que por su cuenta es un rectángulo.
                    overflow:"hidden",
                    width:"100%", height:"100%",
                    borderRadius:"999px",
                    border: encendida ? "none" : "1px solid var(--foreground)",
                    backgroundColor: encendida ? undefined : "var(--background)",
                    // El degradado de CSS se queda debajo como red, por si no
                    // hay WebGL.
                    backgroundImage: encendida ? pintura(skill, skill.hue, 85) : undefined,
                    backgroundSize: encendida ? CAPSULE_DRIFT_SIZE : undefined,
                    animation: encendida ? "capsuleDrift 13s ease-in-out infinite" : undefined,
                    display:"flex", alignItems:"center", justifyContent:"center",
                    fontSize:"13px", fontWeight: encendida ? 500 : 400,
                    color: encendida ? tinta() : "var(--foreground)",
                    whiteSpace:"nowrap",
                    transition:"background 0.15s, color 0.15s",
                  }}>
                    {/* Aquí el encendido NO puede venir del ratón: las cápsulas
                        llevan los eventos desactivados —quien los recibe es el
                        lienzo de la física, que es quien sabe sobre cuál está el
                        cursor—, así que se lo dice `encendida`. */}
                    <MeshGradient
                      colores={colores(skill, skill.hue, 85)}
                      encendido={encendida}
                      velocidadReposo={0}
                      velocidadHover={0.4}
                      suavizado={0.45}
                      escala={0.85}
                      className={encendida ? undefined : "es-apagado"}
                    />
                    <span className="mesh-encima"><Giro>{getLabel(skill)}</Giro></span>
                  </div>

                  {!encendida && (
                    <div style={{
                      position:"absolute", inset:0,
                      borderRadius:"999px",
                      border: `2px solid hsl(${skill.hue}, 85%, 55%)`,
                      opacity: 0,
                      animation: `capsuleGlow ${trimDur}s ease-in-out ${trimDelay}s infinite`,
                    }} />
                  )}
                </div>
              </div>
            );
          })}

          {/* Drop zone overlay */}
          <div style={{
            position:"absolute", bottom:0, left:0, right:0, height:`${DZ_H}px`,
            borderTop:`1px dashed ${dropped ? droppedSkill!.border : isOver && draggedSkill ? draggedSkill.border : "var(--muted)"}`,
            display:"flex", alignItems:"center", justifyContent:"center",
            transition:"background 0.2s",
            background: dropped ? droppedSkill!.color : isOver && draggedSkill ? draggedSkill.color : "transparent",
            pointerEvents:"none",
            zIndex:1,
          }}>
            {dropped ? (
              <div style={{
                position:"relative", display:"flex", alignItems:"center", pointerEvents:"all",
                animation: falling ? "dropExit 0.45s ease-in forwards" : "none",
              }}>
                {/* LA PESTAÑA DE QUITAR. Sale de DEBAJO de la cápsula hacia
                    la derecha, como una etiqueta que asomara por detrás.
                    Mide lo que la cápsula más lo que asoma, y empieza
                    corrida justo esos píxeles hacia la izquierda: ahí su filo
                    derecho coincide con el de la cápsula y queda entera
                    tapada por ella. Al volver a su sitio, lo que se ve
                    aparecer es solo la parte que sobra.

                    Antes esto era un «×» de veinte píxeles flotando al lado,
                    sin caja ni fondo: el blanco más pequeño de toda la
                    pantalla justo para la única acción que deshace algo. */}
                {/* Se pinta también mientras cae: es parte del gesto de
                    quitar, y así se recoge al mismo tiempo que la cápsula se
                    va en lugar de desaparecer de golpe antes. */}
                {(!falling || recogiendo) && (
                  <span
                    className={`dz-pestana${recogiendo ? " se-recoge" : ""}`}
                    style={{ ["--dz-alto" as string]: `${PILL_H}px`, ["--dz-cuerpo" as string]: `${PILL_W}px` }}
                  >
                    <button
                      type="button"
                      className="dz-quitar"
                      disabled={recogiendo}
                      onClick={esconderYQuitar}
                      aria-label={lang === "en" ? "Remove" : "Quitar"}
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                        <path d="M7 7l10 10M17 7L7 17" />
                      </svg>
                    </button>
                  </span>
                )}
                <div style={{
                  position:"relative", zIndex:1,
                  width:`${PILL_W}px`, height:`${PILL_H}px`,
                  borderRadius:"999px",
                  padding:"2px",
                  backgroundImage: pintura(droppedSkill!, droppedSkill!.hue),
                  backgroundSize: CAPSULE_DRIFT_SIZE,
                  animation:"capsuleDrift 15s ease-in-out infinite",
                  flexShrink:0,
                }}>
                  <div style={{
                    width:"100%", height:"100%", borderRadius:"999px",
                    fontSize:"13px", fontWeight:500, color:"var(--foreground)",
                    background: "var(--background)",
                    display:"flex", alignItems:"center", justifyContent:"center",
                  }}>
                    {droppedSkill ? getLabel(droppedSkill) : ""}
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ position:"relative", display:"flex", alignItems:"center" }}>
                {/* Flecha animada que señala la zona de soltar (en absoluto
                    para no desplazar la caja del centro) */}
                <svg className="dz-arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <line x1="4" y1="12" x2="19" y2="12" />
                  <polyline points="13 6 19 12 13 18" />
                </svg>
                <div style={{
                  width:`${PILL_W}px`, height:`${PILL_H}px`,
                  borderRadius:"999px",
                  border:`1.5px dashed ${isOver && draggedSkill ? draggedSkill.border : "var(--muted)"}`,
                  display:"flex", alignItems:"center", justifyContent:"center",
                  transition:"border-color 0.15s",
                }}>
                  <span style={{ fontSize:"12px", color: isOver && draggedSkill ? draggedSkill.border : "var(--muted)" }}>
                    {isOver ? (lang==="en"?"Drop here":"Suelta aquí") : (lang==="en"?"Drag here":"Arrastra aquí")}
                  </span>
                </div>
              </div>
            )}
          </div>
          </>)}
        </div>
      </div>

      <div ref={panelRef} className="skill-panels">
      {selectedPanel in projects && (
        <BounceCards
          items={projects[selectedPanel]}
          categoria={selectedPanel}
          lang={lang}
          hue={skills.find(s => s.id === selectedPanel)?.hue ?? 0}
        />
      )}

      {/* LA CASA. Es la portada de siempre —el nombre, la foto, los oficios y
          la pared—, pero ya no es «Sobre mí»: es lo que hay cuando no has
          pedido nada. La carta larga, que es lo que de verdad contesta a
          «¿quién eres?», se fue al botón de Sobre mí, que es donde alguien la
          va a buscar. Antes esto estaba cruzado: el botón de Sobre mí traía la
          portada y la carta se escondía detrás de un segundo botón al final
          de ella, dos pasos para llegar a lo que el primer botón prometía. */}
      {selectedPanel === "home" && (
        <div className="home-panel panel-about">
          {/* La portada decide QUÉ enseñar; quién lo enseña sigue siendo esta
              pantalla, que es la dueña del panel abierto. Por eso sube los dos
              avisos en vez de cambiar nada por su cuenta. */}
          <PanelSobreMi
            onCategoria={id => {
              // Si la categoría tiene cápsula, se pone en el hueco y el panel
              // va detrás. Las que no la tienen —un panel suelto— cambian el
              // panel a secas, como antes.
              if (id in projects) colocarCapsula(id);
              else setSelectedPanel(id);
            }}
            onContacto={() => setSelectedPanel("contacto")}
          />
        </div>
      )}

      {/* SOBRE MÍ: LA CARTA LARGA. Es el mismo componente que servía la página
          /mas-sobre-mi, traído aquí tal cual. Como panel y no como página
          porque es de la misma familia que el CV y que contacto: tres maneras
          de contestar a quién soy, y las tres se abren sin irse de la
          pantalla, con las casillas y las cápsulas donde estaban. Mandar a
          otra dirección para leer un párrafo largo rompe esa baraja y obliga
          a volver. */}
      {selectedPanel === "about" && (
        <div className="home-panel panel-carta">
          <SobreMi />
        </div>
      )}

      {selectedPanel === "cv" && (
        <div
          className="home-panel panel-cv"
          /* El alto, ya crecido: `cvHeight` es lo que mide el documento en sus
             propias medidas y el aumento se le aplica dentro, así que lo que
             ocupa en la pantalla es el producto de los dos. */
          style={{ height: `${Math.round(cvHeight * cvZoom)}px` }}
        >
          {/* El mismo marco de guiones en marcha que «Sobre mí». */}
          <MarcoHormigas />
          <iframe
            key={`${lang}-${theme}`}
            ref={cvIframeRef}
            src={`${lang === "en" ? "/cv-en/index.html" : "/cv/index.html"}${theme === "dark" ? "?theme=dark" : ""}`}
            title="CV"
            scrolling="no"
            onLoad={engancharCv}
            /* El marco mide lo que se ve, no lo que el documento cree medir:
               el aumento va dentro de él, así que su ventana tiene que ser ya
               del tamaño final o el currículum se queda cortado por abajo. */
            style={{ height: `${Math.round(cvHeight * cvZoom)}px` }}
          />
        </div>
      )}

      {selectedPanel === "contacto" && (
        <div className="home-panel panel-contacto">
          {/* El título a un lado y las dos puertas directas al otro. Estaban en
              una caja aparte debajo del formulario, con el dato siempre a la
              vista; aquí se quedan en dos discos que solo se abren al
              acercarse, porque en esta esquina lo que tiene que leerse es
              «Hablemos», y el correo y el teléfono son la alternativa a
              rellenar el formulario, no lo primero que hay que mirar. */}
          <div className="contacto-cabecera">
            <DropcapTitle es="Hablemos" en="Let's talk" />

            <div className="contacto-atajos">
              <Atajo
                tipo="mail"
                valor="sergioomb96@gmail.com"
                href="mailto:sergioomb96@gmail.com"
                abierto={atajoMenu === "mail"}
                onAbrir={() => setAtajoMenu(m => (m === "mail" ? null : "mail"))}
                onCerrar={() => setAtajoMenu(null)}
                lang={lang}
              />
              <Atajo
                tipo="tel"
                valor="+34 626 17 36 61"
                href="tel:+34626173661"
                abierto={atajoMenu === "tel"}
                onAbrir={() => setAtajoMenu(m => (m === "tel" ? null : "tel"))}
                onCerrar={() => setAtajoMenu(null)}
                lang={lang}
              />
            </div>
          </div>

          <form onSubmit={handleContactSubmit} className="contact-form">
            <input
              type="text"
              required
              placeholder={lang==="en" ? "Name" : "Nombre"}
              value={contactForm.name}
              onChange={(e) => setContactForm(f => ({ ...f, name: e.target.value }))}
              className="contact-input"
            />
            <input
              type="email"
              required
              placeholder="Email"
              value={contactForm.email}
              onChange={(e) => setContactForm(f => ({ ...f, email: e.target.value }))}
              className="contact-input"
            />
            <textarea
              required
              rows={5}
              placeholder={lang==="en" ? "Message" : "Mensaje"}
              value={contactForm.message}
              onChange={(e) => setContactForm(f => ({ ...f, message: e.target.value }))}
              className="contact-input"
            />
            <button
              type="submit"
              disabled={contactStatus === "sending"}
              className="panel-btn panel-btn-pill contact-submit"
            >
              <span className="panel-btn-label">
                <Giro>{contactStatus === "sending"
                  ? (lang==="en" ? "Sending..." : "Enviando...")
                  : (lang==="en" ? "Send" : "Enviar")}</Giro>
              </span>
            </button>

            {contactStatus === "success" && (
              <span className="contact-status">
                {lang==="en" ? "Message sent — thanks!" : "Mensaje enviado — ¡gracias!"}
              </span>
            )}
            {contactStatus === "frenado" && (
              <span className="contact-status-error">
                {lang==="en"
                  ? "Too many messages from here. Try again in an hour, or write to me directly."
                  : "Demasiados mensajes desde aquí. Prueba dentro de un rato, o escríbeme directamente."}
              </span>
            )}
            {contactStatus === "error" && (
              <span className="contact-status-error">
                {lang==="en" ? "Something went wrong. Try again." : "Algo ha fallado. Inténtalo de nuevo."}
              </span>
            )}
          </form>

        </div>
      )}

      </div>

      {/* Aquí no va el botón suelto de volver arriba: lo lleva dentro el menú.
          Dos cosas redondas flotando en la misma esquina, parecidas y de
          distinta familia, se leen como un descuido. En las páginas de
          proyecto, donde no hay menú, el botón sigue yendo solo. */}
      <MenuFlotante
        ver={lejosDeArriba}
        lang={lang}
        activo={selectedPanel}
        onCategoria={colocarCapsula}
        /* El mismo trato que las casillas de arriba, y a propósito: el menú de
           abajo es esa misma navegación al alcance de la mano, así que pulsar
           lo que ya está abierto también cierra. Ver abrirPanel. */
        onPanel={abrirPanel}
      />

    </div>
  );
}
