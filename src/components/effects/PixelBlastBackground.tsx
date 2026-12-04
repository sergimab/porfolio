"use client";

import { useEffect, useState } from "react";
import PixelBlast from "./PixelBlast";
import { EFFECTS } from "@/config/effects";
import { vigilarFotogramas, yaSeSabeQueVaLento } from "./vigilante";

// Fondo global con el PixelBlast real (WebGL). Fijo, detrás del contenido.

export default function PixelBlastBackground() {
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!EFFECTS.backgroundPixels || reduce) return;
    // Si en esta sesión ya se vio que la máquina no puede, no se vuelve a
    // encender para volver a comprobarlo. Ver vigilante.ts.
    if (yaSeSabeQueVaLento()) return;
    setEnabled(true);
  }, []);

  // LA DEFENSA. El fondo es lo más caro de la página y lo menos necesario: si
  // los fotogramas no llegan, se va él y se queda todo lo demás. Quien tenga una
  // máquina capaz no se entera de que esto existe.
  useEffect(() => {
    if (!enabled) return;
    return vigilarFotogramas(() => setEnabled(false));
  }, [enabled]);

  useEffect(() => {
    const read = () =>
      setTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light");
    read();
    // El atributo data-theme puede aplicarse DESPUÉS de montarse este
    // componente. Leyéndolo solo al montar, en oscuro se quedaba con el color
    // del tema claro (#1C1A16) y las partículas resultaban invisibles sobre el
    // fondo oscuro: solo se veían las tintadas de verde. El observer mantiene
    // el color sincronizado sin depender de cuándo se aplique el tema.
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    const onTheme = (e: Event) => {
      const t = (e as CustomEvent).detail;
      if (t === "light" || t === "dark") setTheme(t);
    };
    window.addEventListener("themechange", onTheme);
    return () => {
      observer.disconnect();
      window.removeEventListener("themechange", onTheme);
    };
  }, []);

  if (!enabled) return null;

  // Blanco sobre oscuro / oscuro sobre claro, para que siempre se vea.
  const color = theme === "dark" ? "#F2EEE2" : "#1C1A16";

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        // EL ALTO GRANDE, NO EL DE AHORA MISMO.
        //
        // Con `inset: 0` el lienzo medía la ventana, y en un teléfono la
        // ventana cambia de alto mientras se baja: la barra de direcciones se
        // esconde al bajar y vuelve al subir. Cada uno de esos movimientos
        // redimensionaba el lienzo, que rehace los búferes de la tarjeta
        // gráfica y vuelve a trazar el cuadro entero. Eso es el parpadeo del
        // fondo al hacer scroll, y además compite con el scroll justo cuando
        // más falta hace la máquina.
        //
        // `lvh` es el alto de la ventana CON LA BARRA ESCONDIDA, que es el
        // mayor de los dos y no cambia nunca. Así el lienzo se mide una vez:
        // cuando la barra está puesta sobra un poco por abajo, y como es un
        // fondo de puntos sin arriba ni abajo, no se nota.
        height: "100lvh",
        zIndex: 0,
        pointerEvents: "none",
      }}
      aria-hidden="true"
    >
      <PixelBlast
        variant="square"
        pixelSize={2}
        color={color}
        patternScale={2.25}
        patternDensity={0.05}
        /* Que la trama no cuaje. El campo de ruido deja ratos en que una zona
           entera se enciende casi del todo, y eso deja de ser un fondo de
           puntos para ser un borrón que compite con lo que hay encima. Con el
           techo, ninguna zona pasa de encender uno de cada seis. Las ondas
           del clic van por otro camino y no se tocan. */
        techoAmbiente={0.12}
        /* Y que no se coma el texto. La página no tiene papel propio por
           debajo de los apartados, así que una frase puede caer justo encima
           de una zona encendida y ahí compiten dos cosas blancas. A poco más
           de media tinta el fondo se sigue viendo y deja leer lo de delante.
           Las ondas del clic salen enteras. */
        tintaAmbiente={0.55}
        pixelSizeJitter={0.1}
        enableRipples
        rippleSpeed={0.4}
        rippleThickness={0.12}
        rippleIntensityScale={1.5}
        liquid={false}
        speed={0.6}
        edgeFade={0}
        transparent
        maxPixelRatio={1}
        maxFps={30}
        tintColor="#22C55E"
        tintSelector=".hover-trail-target"
        style={{ width: "100%", height: "100%" }}
      />
    </div>
  );
}
