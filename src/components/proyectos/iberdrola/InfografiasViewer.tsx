"use client";

import { useEffect, useRef, useState } from "react";
import { useLang } from "@/components/shared/useLang";
import "./InfografiasViewer.css";

type Mod = { slug: string; es: string; en: string };

// Módulos clasificados por el ancho para el que fueron diseñados.
const SIZES: { key: "565" | "980" | "1256"; label: string; mods: Mod[] }[] = [
  {
    key: "565",
    label: "Contenido interior",
    mods: [
      { slug: "blade-lifter",               es: "Blade Lifter",                  en: "Blade Lifter" },
      { slug: "palas-aerogenerador",        es: "Palas de un aerogenerador",     en: "Wind turbine blades" },
      { slug: "subestacion-electrica",      es: "Subestación eléctrica",         en: "Electrical substation" },
      { slug: "cobots",                     es: "Cobots",                        en: "Cobots" },
      { slug: "energias-limpias",           es: "Energías limpias",              en: "Clean energy" },
      { slug: "turismo-espacial",           es: "Turismo espacial",              en: "Space tourism" },
      { slug: "realidad-aumentada",         es: "Realidad aumentada",            en: "Augmented reality" },
      { slug: "baterias-ion-litio",         es: "Baterías de ion de litio",      en: "Lithium-ion batteries" },
    ],
  },
  {
    key: "980",
    label: "Ancho completo",
    mods: [
      { slug: "funcionamiento-visual-bombeo", es: "Funcionamiento hidráulica por bombeo", en: "Pumped-storage hydropower" },
      { slug: "mapa-visual-bombeo",           es: "Mapa de instalaciones por bombeo",     en: "Pumped-storage facilities map" },
      { slug: "tipos-movilidad-sostenible",   es: "Tipos de movilidad sostenible",        en: "Sustainable mobility types" },
    ],
  },
  {
    key: "1256",
    label: "Ancho extendido",
    mods: [
      { slug: "grupos-de-interes", es: "Grupos de interés",     en: "Stakeholders" },
      { slug: "mapa-clientes",     es: "Mapa de clientes",      en: "Customer map" },
      { slug: "home-mapa-2025",    es: "Mapa home Iberdrola",   en: "Iberdrola home map" },
    ],
  },
];

/* ── LO QUE SE MUEVE DENTRO DEL MARCO ──────────────────────────────────────
   EN LOS CARRUSELES, SOLO SE MUEVE LA DIAPOSITIVA QUE SE VE.

   Dos de estos módulos —energías limpias y palas de aerogenerador— traen cinco
   o seis vídeos marcados con `autoplay`, así que arrancaban todos a la vez al
   abrir la infografía. Para cuando pasabas a la cuarta diapositiva, su
   animación llevaba medio minuto dando vueltas: te la encontrabas empezada y te
   perdías justo el principio, que es lo que explica la ilustración.

   Ahora la diapositiva activa empieza por el primer fotograma cada vez que se
   llega a ella, y las demás esperan paradas. De paso, el navegador deja de
   descodificar seis vídeos a la vez para enseñar uno.

   Y SE ARREGLA DESDE AQUÍ, no módulo a módulo. Cada infografía es un entregable
   cerrado que se le dio al cliente tal cual, con su propio HTML y su propio
   guion; tocarlos uno a uno sería tocar el archivo. Como el marco es del mismo
   sitio, desde fuera se puede alcanzar lo de dentro, y lo que vale para uno
   vale para todos los que vengan.

   SOLO SE TOCA LO QUE ESTÁ DENTRO DE UN CARRUSEL de verdad. Hay módulos con
   varios vídeos a la vista al mismo tiempo —el del bombeo hidráulico son cinco
   pasos, uno al lado de otro— y ahí moverlos todos es lo correcto. Y hay otros
   que ya se gobiernan solos, como el de los cobots. A esos no se les toca. */
function gobernarCarrusel(doc: Document) {
  const slides = Array.from(doc.querySelectorAll<HTMLElement>(".swiper-slide"));
  const videos = slides.flatMap((s) => Array.from(s.querySelectorAll<HTMLVideoElement>("video")));
  // Sin diapositiva activa no hay carrusel en marcha, y entonces esto no sabe
  // cuál es la que se ve: mejor no tocar nada que dejar la infografía quieta.
  if (!videos.length || !doc.querySelector(".swiper-slide-active")) return () => {};

  videos.forEach((v) => {
    v.autoplay = false;
    v.pause();
    v.currentTime = 0;
  });

  const repartir = () => {
    videos.forEach((v) => {
      const activa = v.closest(".swiper-slide")?.classList.contains("swiper-slide-active");
      if (activa) {
        if (v.paused) {
          v.currentTime = 0;
          void v.play().catch(() => {});
        }
      } else if (!v.paused) {
        v.pause();
        v.currentTime = 0;
      }
    });
  };

  repartir();
  // Swiper marca la diapositiva que toca cambiándole la clase, así que lo que
  // se vigila es eso y no el gesto: da igual si se ha llegado con las flechas,
  // arrastrando o con el teclado.
  const mo = new MutationObserver(repartir);
  slides.forEach((s) => mo.observe(s, { attributes: true, attributeFilter: ["class"] }));
  return () => mo.disconnect();
}

/* ── VOLVER A MEDIR EL CARRUSEL ────────────────────────────────────────────
   LOS CARRUSELES SE DAN SU PROPIA ALTURA, Y SE LA DAN DEMASIADO PRONTO.

   Swiper, al arrancar, mide la diapositiva que toca y le pone ese alto a mano
   al carrusel. El problema es cuándo: lo hace al cargar el guion, cuando las
   ilustraciones todavía no han llegado y ocupan cero. En energías limpias la
   diapositiva mide 369 y el carrusel se quedaba en los 313 que medía sin la
   ilustración, así que las últimas líneas del texto se metían debajo del
   paginador y la pieza se veía apretada y cortada.

   No se arregla solo porque nada se lo pide: para Swiper no ha pasado nada,
   la ventana no ha cambiado de tamaño. Avisarle de un «resize» tampoco vale,
   porque comprueba la medida de la ventana y ve la de siempre. Hay que
   pedírselo por su nombre, que es lo que hace esto.

   Va DESDE FUERA y no módulo a módulo, por lo mismo que lo de los vídeos: cada
   infografía es un entregable cerrado que se entregó tal cual, y el marco es
   lo único de casa. */
type ConSwiper = HTMLElement & {
  swiper?: { update(): void; updateAutoHeight(velocidad: number): void };
};
function remedirCarruseles(doc: Document) {
  for (const el of doc.querySelectorAll<ConSwiper>(".swiper")) {
    el.swiper?.update();
    // Sin transición: esto es una corrección de una medida mal tomada, no un
    // cambio de diapositiva. Animarlo sería enseñar el error moviéndose.
    el.swiper?.updateAutoHeight(0);
  }
}

// Iframe del módulo activo: alto SIEMPRE ajustado al contenido mediante un
// ResizeObserver dentro del documento, así nunca se corta por abajo.
function ModuleFrame({ slug, lang, size }: { slug: string; lang: "es" | "en"; size: string }) {
  const ref = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(600);
  const [cargando, setCargando] = useState(true);
  // La dirección del módulo, en una sola variable: es a la vez lo que se le
  // pide al marco y la vara de medir para saber si lo que hay dentro ya es
  // este módulo o todavía el anterior.
  const ruta = `/proyectos/iberdrola/infografias/${slug}/index_${lang === "en" ? "EN" : "ES"}.html`;

  // FUERA DE PANTALLA NO SE MUEVE NADA. La infografía está al final de una
  // página larga, y mientras se lee lo de arriba el navegador seguía
  // descodificando sus vídeos en bucle. Al salir del hueco se para lo que
  // estuviera sonando y al volver se reanuda exactamente eso, ni más: así no se
  // arranca por error un vídeo que el propio módulo tenía escondido.
  useEffect(() => {
    const iframe = ref.current;
    if (!iframe) return;
    let parados: HTMLVideoElement[] = [];

    const io = new IntersectionObserver(
      ([e]) => {
        const doc = iframe.contentDocument;
        if (!doc) return;
        if (e.isIntersecting) {
          parados.forEach((v) => void v.play().catch(() => {}));
          parados = [];
        } else {
          parados = Array.from(doc.querySelectorAll<HTMLVideoElement>("video")).filter(
            (v) => !v.paused,
          );
          parados.forEach((v) => v.pause());
        }
      },
      { rootMargin: "200px" },
    );
    io.observe(iframe);
    return () => io.disconnect();
  }, [ruta]);

  useEffect(() => {
    const iframe = ref.current;
    if (!iframe) return;
    // CADA MÓDULO QUE SE ELIGE ES UNA PÁGINA ENTERA que se carga de nuevo, así
    // que se tapa el hueco hasta que esté. Se dice AQUÍ, en el mismo efecto
    // que lo destapa, y no en uno aparte: en uno aparte corría después de
    // este, y lo que ocurría es que el módulo terminaba de cargar, se destapaba
    // y acto seguido se volvía a tapar para siempre. El marco se quedaba
    // invisible y la infografía parecía no haber cargado.
    setCargando(true);
    let ro: ResizeObserver | null = null;
    let roMarco: ResizeObserver | null = null;
    let soltarCarrusel: (() => void) | null = null;

    // EL ANCHO DEL MÓDULO SE LE DICE A MANO. En las pantallas grandes la
    // página entera se dibuja agrandada, y Safari le da al documento de un
    // marco el ancho YA AGRANDADO para maquetar aunque luego solo enseñe el
    // de verdad: la infografía se maquetaba sobre un 24 % más de sitio del
    // que tenía y se cortaba por la derecha. Decirle el hueco exacto lo
    // arregla en Safari y no cambia nada en Chrome, que ya usaba ese número.
    const ajustarAncho = (doc: Document) => {
      if (iframe.offsetWidth > 0) doc.documentElement.style.width = `${iframe.offsetWidth}px`;
    };

    const attach = () => {
      const doc = iframe.contentDocument;
      if (!doc?.body) return;
      // ¿ES YA EL MÓDULO NUEVO? Al cambiar de infografía, el marco tarda un
      // momento en soltar la anterior, y durante ese momento aquí dentro
      // todavía está la de antes. Medirla sería dar por buena una página que
      // está a punto de desaparecer.
      if (decodeURI(doc.location?.pathname ?? "") !== ruta) return;
      const fit = () => {
        ajustarAncho(doc);
        setHeight(doc.body.scrollHeight);
      };
      fit();
      ro?.disconnect();
      ro = new ResizeObserver(fit);
      ro.observe(doc.body);
      // Y cuando cambia el hueco —al estirar la ventana— se vuelve a decir.
      // Si lo que ha cambiado es el ANCHO, además hay que remedir el carrusel:
      // a otro ancho el texto se reparte en otras líneas y la diapositiva deja
      // de medir lo que medía. El alto no cuenta, porque el alto lo movemos
      // nosotros y preguntar por él aquí sería morderse la cola.
      roMarco?.disconnect();
      let anchoAnterior = iframe.offsetWidth;
      roMarco = new ResizeObserver(() => {
        if (iframe.offsetWidth !== anchoAnterior) {
          anchoAnterior = iframe.offsetWidth;
          ajustarAncho(doc);
          remedirCarruseles(doc);
        }
        fit();
      });
      roMarco.observe(iframe);
      setCargando(false);
      // El carrusel se monta en cuanto el guion del módulo ha corrido. Un
      // respiro de nada: Swiper reparte sus clases al final de su propio
      // arranque, y preguntarle antes sería preguntarle a un carrusel que
      // todavía no existe.
      soltarCarrusel?.();
      window.setTimeout(() => {
        soltarCarrusel = gobernarCarrusel(doc);
      }, 80);

      // Y LA MEDIDA BUENA, CUANDO YA HAY TODO QUE MEDIR. La carga de la página
      // no espera a las ilustraciones ni a las tipografías, que es justo lo que
      // le da su alto a cada diapositiva. Así que se espera aquí a que lleguen
      // y entonces se remide. Lo que falle también cuenta como llegado: una
      // imagen rota ya no va a cambiar de tamaño.
      const esperas: Promise<unknown>[] = [];
      for (const img of doc.images) {
        if (img.complete) continue;
        esperas.push(
          new Promise((listo) => {
            img.addEventListener("load", listo, { once: true });
            img.addEventListener("error", listo, { once: true });
          }),
        );
      }
      esperas.push(doc.fonts?.ready ?? Promise.resolve(null));
      void Promise.all(esperas).then(() => {
        // El marco puede haber cambiado de módulo mientras tanto.
        if (iframe.contentDocument !== doc) return;
        remedirCarruseles(doc);
        fit();
      });
    };

    iframe.addEventListener("load", attach);
    attach(); // por si ya estaba cargado
    return () => {
      iframe.removeEventListener("load", attach);
      ro?.disconnect();
      roMarco?.disconnect();
      soltarCarrusel?.();
    };
  }, [ruta]);

  return (
    /* El ancho de cada grupo lo lleva AHORA LA CAJA y no el marco: la que se
       coloca en la rejilla es ella, así que las medidas de `igv-frame-565` y
       compañía tienen que ir donde se colocan. El marco se estira dentro. */
    <div
      className={`igv-hueco igv-frame-${size}`}
      data-cargando={cargando}
      style={{ height: `${height}px` }}
    >
      <iframe
        ref={ref}
        className="igv-frame"
        src={ruta}
        title={slug}
        scrolling="no"
        allow="autoplay" /* los módulos con vídeo no arrancan en móvil sin esto */
        style={{ height: `${height}px` }}
      />
      <span className="igv-cargando" aria-hidden="true" />
    </div>
  );
}

export default function InfografiasViewer() {
  const lang = useLang();
  const [sizeKey, setSizeKey] = useState<"565" | "980" | "1256">("565");
  const [menuOpen, setMenuOpen] = useState(false);
  const group = SIZES.find((s) => s.key === sizeKey) ?? SIZES[0];
  const [active, setActive] = useState(group.mods[0].slug);
  const current = group.mods.find((m) => m.slug === active) ?? group.mods[0];
  const label = (m: Mod) => (lang === "en" ? m.en : m.es);

  const changeSize = (key: "565" | "980" | "1256") => {
    setSizeKey(key);
    const g = SIZES.find((s) => s.key === key)!;
    setActive(g.mods[0].slug);
    setMenuOpen(false);
  };

  return (
    <div className="igv-sys">
      <div className="igv-tabs">
        {SIZES.map((s) => (
          <button
            key={s.key}
            className="igv-tab"
            data-active={s.key === sizeKey}
            onClick={() => changeSize(s.key)}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="igv-box" data-tab={sizeKey}>
        <div className="igv">
          {/* Móvil: desplegable con la infografía activa; la lista se abre
              POR ENCIMA del contenido inferior, sin desplazarlo. */}
          <div className="igv-dd" data-open={menuOpen}>
            <button className="igv-dd-toggle" onClick={() => setMenuOpen(!menuOpen)}>
              <span>{label(current)}</span>
              <svg className="igv-dd-chevron" width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                <path d="M2 5l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            {menuOpen && (
              <div className="igv-dd-list">
                {group.mods
                  .filter((m) => m.slug !== current.slug)
                  .map((m) => (
                    <button
                      key={m.slug}
                      className="igv-dd-item"
                      onClick={() => { setActive(m.slug); setMenuOpen(false); }}
                    >
                      {label(m)}
                    </button>
                  ))}
              </div>
            )}
          </div>

          <nav className="igv-nav">
            {group.mods.map((m) => (
              <button
                key={m.slug}
                className="igv-btn"
                data-active={m.slug === current.slug}
                onClick={() => setActive(m.slug)}
              >
                {label(m)}
              </button>
            ))}
          </nav>
          <ModuleFrame slug={current.slug} lang={lang} size={sizeKey} />
        </div>
      </div>
    </div>
  );
}
