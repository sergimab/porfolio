"use client";

import { useEffect, useMemo, useState } from "react";
import { flushSync } from "react-dom";
import Giro from "@/components/shared/Giro";
import { cambiarTemaConTinte } from "@/lib/tinte-de-tema";
import Link from "next/link";
import MenuHamburguesa from "./MenuHamburguesa";
import "./Header.css";

// LO QUE SE ESCRIBE SOLO DESPUÉS DE «Hola, soy».
//
// Antes eran dos trozos sin la ese —"ergio" y "harkastic"— porque la S iba
// fuera, fija, y así no se borraba al cambiar de palabra. Ya no vale: ahora hay
// una frase que no empieza por ese, así que la primera letra entra en la lista
// con las demás.
//
// Y van por idioma, que antes no hacía falta: un nombre propio es el mismo en
// los dos, pero una frase no.
const SALUDOS = {
  es: ["Sergio", "Sergiosamente", "la persona perfecta para tu proyecto"],
  en: ["Sergio", "Sergiosamente", "the right person for your project"],
};

const labels = {
  es: { dark: "Oscuro", light: "Claro" },
  en: { dark: "Dark", light: "Light" },
};

type Lang = keyof typeof labels;

function formatDateTime(date: Date, lang: Lang) {
  const timeStr = date.toLocaleTimeString(lang === "es" ? "es-ES" : "en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: lang === "en",
  });
  const dateStr = date.toLocaleDateString(lang === "es" ? "es-ES" : "en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  return { timeStr, dateStr };
}

// LOS TIEMPOS DEL TECLEO, en milisegundos: lo que tarda cada letra en
// aparecer, lo que tarda en borrarse y lo que la frase se queda quieta.
//
// Estaban en 80 / 50 / 10000, y con tres frases eso daba un ciclo de 37
// segundos: quien entraba veía una, y para ver las otras dos tenía que quedarse
// más de medio minuto mirando la cabecera. La pausa era casi todo.
//
// Con 45 / 25 / 3500 el ciclo baja a 14 segundos y las tres se ven sin esperar.
// La pausa no se puede recortar mucho más: la frase larga son siete palabras y
// por debajo de tres segundos no da tiempo a leerla antes de que se borre.
function useTypewriter(words: string[], typingSpeed = 45, deletingSpeed = 25, pauseMs = 3500) {
  const [displayed, setDisplayed] = useState("");
  const [wordIndex, setWordIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const current = words[wordIndex];

    if (!isDeleting && displayed === current) {
      const pause = setTimeout(() => setIsDeleting(true), pauseMs);
      return () => clearTimeout(pause);
    }

    if (isDeleting && displayed === "") {
      setIsDeleting(false);
      setWordIndex((i) => (i + 1) % words.length);
      return;
    }

    const timeout = setTimeout(() => {
      setDisplayed(isDeleting
        ? current.slice(0, displayed.length - 1)
        : current.slice(0, displayed.length + 1)
      );
    }, isDeleting ? deletingSpeed : typingSpeed);

    return () => clearTimeout(timeout);
  }, [displayed, isDeleting, wordIndex, words, typingSpeed, deletingSpeed, pauseMs]);

  return displayed;
}

export default function Header() {
  // Oscuro de salida, igual que el atributo que ya trae el HTML del servidor.
  // Si aquí dijera «claro», el primer efecto lo escribiría encima y volvería el
  // fogonazo que ese atributo evita.
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const [lang, setLang] = useState<Lang>("es");
  // Inicia en null: así SSR y primer render del cliente coinciden (sin hora);
  // la hora real se pone tras montar, evitando el mismatch de hidratación.
  const [now, setNow] = useState<Date | null>(null);
  // Memorizado: el efecto del tecleo depende de la IDENTIDAD de la lista, y un
  // array nuevo en cada render lo reiniciaría sin parar.
  const saludos = useMemo(() => SALUDOS[lang], [lang]);
  const typedName = useTypewriter(saludos);

  useEffect(() => {
    const stored = localStorage.getItem("theme") as "light" | "dark" | null;
    const storedLang = localStorage.getItem("lang") as Lang | null;
    if (stored) setTheme(stored);
    if (storedLang) setLang(storedLang);
  }, []);

  // El atributo del tema se aplica en cada cambio de estado (incluida la
  // lectura inicial), pero SOLO se persiste/emite al pulsar el toggle: si se
  // persistiera aquí, el montaje inicial (p. ej. al volver atrás) escribiría
  // los valores por defecto y machacaría la elección guardada del usuario.
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  // TODO EL CAMBIO, EN UN SOLO FOTOGRAMA. Quien lanza el tinte hace una foto de
  // la página justo después de llamar aquí, así que lo que no haya cambiado
  // para entonces saldría en la foto con el modo viejo: el logo al revés, la
  // bolita en el lado que no es, el fondo animado del otro color.
  //
  // De ahí el `flushSync`, que obliga a React a repintar ahora mismo en vez de
  // cuando le venga bien, y de ahí que el atributo se escriba aquí a mano
  // aunque el efecto de arriba ya lo haga: ese efecto corre después del
  // repintado, que para esto es tarde.
  const changeTheme = (t: "light" | "dark") => {
    flushSync(() => setTheme(t));
    document.documentElement.setAttribute("data-theme", t);
    localStorage.setItem("theme", t);
    window.dispatchEvent(new CustomEvent("themechange", { detail: t }));
  };

  const changeLang = (l: Lang) => {
    setLang(l);
    localStorage.setItem("lang", l);
    window.dispatchEvent(new CustomEvent("langchange", { detail: l }));
  };

  useEffect(() => {
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const { timeStr, dateStr } = now ? formatDateTime(now, lang) : { timeStr: "", dateStr: "" };
  const t = labels[lang];

  const iconNode = (
    <Link
      href="/"
      aria-label={lang === "es" ? "Volver al inicio" : "Back to home"}
      /* ESTANDO YA EN LA PORTADA el enlace no hace nada: el navegador no
         recarga la dirección que ya tiene puesta, y la portada se quedaría
         con el panel que estuviera abierto. Así que allí el logo no navega,
         avisa, y quien lleva los paneles se encarga de cerrar lo que haya y
         subir. En cualquier otra página sigue siendo un enlace de los de
         siempre. */
      onClick={e => {
        if (window.location.pathname !== "/") return;
        e.preventDefault();
        window.dispatchEvent(new Event("ir-a-casa"));
      }}
      style={{
      width: "36px", height: "36px", borderRadius: "50%", overflow: "hidden",
      display: "flex", alignItems: "center", justifyContent: "center",
      background: "transparent", flexShrink: 0,
    }}>
      <img
        src={theme === "dark" ? "/marca/logo-claro.svg" : "/marca/logo-oscuro.svg"}
        alt="Sergio Martín Barahona"
        style={{ width: "34px", height: "34px" }}
      />
    </Link>
  );

  const textNode = (
    <span className="header-greeting" style={{ fontSize: "14px", color: "var(--foreground)" }}>
      {/* En inglés era «Hi, it's», que con un nombre ya sonaba raro y con una
          frase no se sostiene: «Hi, it's the right person» no lo dice nadie. */}
      {lang === "es" ? "Hola, soy " : "Hi, I'm "}
      <span style={{ fontWeight: 500 }}>
        {typedName}
        <span className="header-caret" style={{ display:"inline-block", width:"1.5px", height:"0.9em", background:"var(--foreground)", marginLeft:"1px", verticalAlign:"text-bottom", animation:"blink 1s step-end infinite" }} aria-hidden="true" />
      </span>{" "}
      👋
    </span>
  );

  const avatarNode = (
    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
      {iconNode}
      {textNode}
    </div>
  );

  return (
    <>
    {/* Dos clases: `header-wrap` es la caja de ancho que comparte con el pie, y
        `header-barra` la identifica como ESTA barra. La entrada de la portada
        la hace bajar desde arriba, y sin la segunda clase el pie —que lleva la
        primera— se habría ido a bajar con ella. Ver Entrada.css. */}
    <div className="header-wrap header-barra" style={{ position: "sticky", top: 0, zIndex: 50 }}>
    <header style={{
      width: "100%",
      padding: "16px 24px",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      borderLeft: "1.5px solid var(--foreground)",
      borderRight: "1.5px solid var(--foreground)",
      borderBottom: "1.5px solid var(--foreground)",
      borderRadius: "0 0 16px 16px",
      background: "var(--background)",
    }}>

      {/* Avatar — icon + animated greeting, shown on both desktop and mobile */}
      <div className="header-avatar-desktop">
        {avatarNode}
      </div>

      {/* Right: time + date + toggles — time/date hidden on mobile */}
      <div className="header-right">

        {/* Time + date — hidden on mobile */}
        <div className="header-time" style={{ alignItems: "baseline", gap: "6px" }}>
          <span style={{ fontSize: "14px", fontWeight: 500, color: "var(--foreground)", fontVariantNumeric: "tabular-nums" }}>
            {timeStr}
          </span>
          <span style={{ fontSize: "13px", color: "var(--muted)" }}>
            {dateStr}
          </span>
        </div>

        {/* Divider — hidden on mobile */}
        <div className="header-divider" style={{ width: "1px", height: "16px", background: "var(--velo)" }} aria-hidden="true" />

        {/* Theme + language toggles grouped */}
        <div className="header-toggles">
          <button
            /* El círculo del tinte sale del centro del propio interruptor, así
               que hay que medirlo en el momento del clic: su sitio cambia con el
               ancho de la ventana y en el móvil vive dentro del menú. */
            onClick={e => {
              const sitio = e.currentTarget.getBoundingClientRect();
              cambiarTemaConTinte(sitio, () =>
                changeTheme(theme === "light" ? "dark" : "light"),
              );
            }}
            aria-label="Cambiar tema"
            style={{ background: "none", border: "none", cursor: "pointer", padding: 0, display: "flex", alignItems: "center" }}
          >
            <div style={{
              width: "60px", height: "30px",
              borderRadius: "999px",
              border: "1px solid var(--foreground)",
              position: "relative",
              transition: "border-color 0.2s var(--curva-respuesta)",
              display: "flex",
              alignItems: "center",
            }}>
              {/* sun icon — always on right side */}
              <span style={{
                position: "absolute", right: "6px",
                display: "flex", alignItems: "center",
              }}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: "var(--muted)" }}>
                  <circle cx="12" cy="12" r="4"/>
                  <line x1="12" y1="2" x2="12" y2="4"/><line x1="12" y1="20" x2="12" y2="22"/>
                  <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
                  <line x1="2" y1="12" x2="4" y2="12"/><line x1="20" y1="12" x2="22" y2="12"/>
                  <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
                </svg>
              </span>
              {/* moon icon — always on left side */}
              <span style={{
                position: "absolute", left: "6px",
                display: "flex", alignItems: "center",
              }}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: "var(--muted)" }}>
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
                </svg>
              </span>
              {/* LA BOLITA QUE CORRE DE UN LADO A OTRO.
                  Se mueve con `transform` y no cambiando `left`, que es lo
                  que hacía antes. Mover `left` obliga al navegador a
                  recolocar la pieza en cada fotograma; `transform` lo resuelve
                  la tarjeta gráfica y va fino hasta en un teléfono viejo.

                  Y la curva tiene una pizca de pasada de frenada al final.
                  Es la única pieza de toda la interfaz que imita un objeto con
                  mecanismo, y ese rebase mínimo es lo que la hace sonar a
                  interruptor en vez de a caja que se desliza. En el resto del
                  sitio sería un gracioso de más: ver globals.css. */}
              <div className="theme-toggle-dot" style={{
                position: "absolute",
                top: "4px",
                left: "4px",
                transform: theme === "dark" ? "translateX(28px)" : "translateX(0)",
                width: "20px", height: "20px",
                borderRadius: "50%",
                border: "1px solid var(--foreground)",
                background: "var(--background)",
                transition: "transform 0.26s var(--curva-chasquido)",
                zIndex: 1,
              }} />
            </div>
          </button>

        {/* Language toggle */}
        {/* LA PASTILLA SE MIDE SOLA, y antes estaba clavada a 64. Ahí dentro no
            cabían las dos palabras con su relleno, así que se aplastaban contra
            el borde de la pastilla y todo el aire sobrante se le quedaba a la
            barra del medio. Sin ancho fija, el relleno de los lados es real y
            la separación entre ES y EN la pone la barra, no lo que sobre. */}
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "center", gap: "1px",
          border: "1px solid var(--foreground)", borderRadius: "999px",
          padding: "0 8px", height: "32px",
        }}>
          <button
            onClick={() => changeLang("es")}
            aria-label="Español"
            style={{
              background: "none", border: "none", cursor: "pointer",
              // Relleno para que el blanco al que se apunta llegue a 24 x 24,
              // que es el mínimo de la norma. Las letras siguen midiendo lo
              // mismo; lo que crece es la zona que responde al dedo, que en un
              // móvil eran 16 x 20 y se fallaba.
              padding: "4px 2px",
              display: "flex", alignItems: "center", justifyContent: "center",
              minWidth: "24px", minHeight: "24px",
              fontSize: "13px",
              color: lang === "es" ? "var(--foreground)" : "var(--muted)",
              fontWeight: lang === "es" ? 500 : 400,
              transition: "color 0.2s var(--curva-respuesta)",
            }}
          >
            <Giro>ES</Giro>
          </button>
          <span style={{ color: "var(--velo)", fontSize: "12px", lineHeight: 1 }}>/</span>
          <button
            onClick={() => changeLang("en")}
            aria-label="English"
            style={{
              background: "none", border: "none", cursor: "pointer",
              padding: "4px 2px",
              display: "flex", alignItems: "center", justifyContent: "center",
              minWidth: "24px", minHeight: "24px",
              fontSize: "13px",
              color: lang === "en" ? "var(--foreground)" : "var(--muted)",
              fontWeight: lang === "en" ? 500 : 400,
              transition: "color 0.2s var(--curva-respuesta)",
            }}
          >
            <Giro>EN</Giro>
          </button>
        </div>

        {/* La navegación del teléfono, al lado del idioma. En escritorio no
            se pinta: allí está todo a la vista. */}
        <MenuHamburguesa lang={lang} />

        </div> {/* end header-toggles */}
      </div>

    </header>
    </div>
    </>
  );
}
