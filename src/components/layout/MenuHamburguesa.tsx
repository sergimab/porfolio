"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CATEGORIAS } from "@/components/shared/proyectos";
import { caminoDePanel, esLaPortada } from "@/lib/rutas-panel";
import "./MenuHamburguesa.css";

// LA HAMBURGUESA DE LA CABECERA.
//
// Releva al menú que se quedaba abajo, que está apagado. La cabecera es
// pegajosa y acompaña a la página entera, así que la navegación va donde ya
// está siempre a mano en lugar de aparecer flotando por su cuenta.
//
// CÓMO LLEGA A SU DESTINO, que no es lo mismo según dónde se pulse:
//  · En la portada los destinos no son páginas, son paneles de esa misma
//    pantalla. Cambiar la dirección no serviría: el navegador no recarga y
//    los paneles no se enterarían. Así que se avisa con un evento y la
//    portada hace lo que ya hacía con el menú de abajo.
//  · Fuera de la portada sí hay que ir a otro sitio, y la portada ya sabe
//    abrir el panel que le pide su ruta, o la categoría de «?cat=».
//
// Y «estar en la portada» ya no es «estar en /»: los apartados tienen ruta
// propia —/cv, /sobre-mi, /contacto— y siguen siendo la misma pantalla, así
// que preguntarlo a mano dejaba la hamburguesa recargando la página entera
// para cambiar de panel desde cualquiera de ellos.
// Las dos puertas estaban abiertas desde antes: aquí solo se elige una.

const ROTULOS = {
  es: { abrir: "Abrir menú", cerrar: "Cerrar menú", casa: "Inicio", about: "Sobre mí", cv: "CV", contacto: "Contacto", donde: "Ir a" },
  en: { abrir: "Open menu", cerrar: "Close menu", casa: "Home", about: "About", cv: "CV", contacto: "Contact", donde: "Go to" },
};

type Lang = "es" | "en";

export default function MenuHamburguesa({ lang }: { lang: Lang }) {
  const [abierto, setAbierto] = useState(false);
  const caja = useRef<HTMLDivElement>(null);
  const boton = useRef<HTMLButtonElement>(null);
  const router = useRouter();
  const t = ROTULOS[lang];

  // Se cierra al pulsar fuera y con Escape, y entonces el foco vuelve al
  // botón: quien va con el teclado no puede quedarse señalando algo que
  // acaba de desaparecer.
  useEffect(() => {
    if (!abierto) return;
    const fuera = (e: PointerEvent) => {
      if (!caja.current?.contains(e.target as Node)) setAbierto(false);
    };
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setAbierto(false); boton.current?.focus(); }
    };
    document.addEventListener("pointerdown", fuera);
    document.addEventListener("keydown", tecla);
    return () => {
      document.removeEventListener("pointerdown", fuera);
      document.removeEventListener("keydown", tecla);
    };
  }, [abierto]);

  const ir = (tipo: "cat" | "panel", id: string) => {
    setAbierto(false);
    if (esLaPortada(window.location.pathname)) {
      window.dispatchEvent(new CustomEvent("menu-sitio", { detail: { tipo, id } }));
      return;
    }
    router.push(tipo === "cat" ? `/?cat=${id}` : caminoDePanel(id));
  };

  const destinos: { id: string; texto: string }[] = [
    { id: "home", texto: t.casa },
    { id: "about", texto: t.about },
    { id: "cv", texto: t.cv },
    { id: "contacto", texto: t.contacto },
  ];

  return (
    <div className="mh" ref={caja}>
      <button
        ref={boton}
        type="button"
        className="mh-boton"
        aria-expanded={abierto}
        aria-label={abierto ? t.cerrar : t.abrir}
        onClick={() => setAbierto(a => !a)}
      >
        {/* Tres rayas que se vuelven aspa: las de los extremos giran y se
            cruzan, y la del medio se va. Es el mismo botón al revés, y verlo
            girar lo cuenta mejor que cambiar un dibujo por otro. */}
        <span className="mh-raya" aria-hidden="true" />
        <span className="mh-raya" aria-hidden="true" />
        <span className="mh-raya" aria-hidden="true" />
      </button>

      {abierto && (
        <nav className="mh-panel" aria-label={t.donde}>
          <ul className="mh-lista">
            {destinos.map(d => (
              <li key={d.id}>
                <button type="button" className="mh-fila" onClick={() => ir("panel", d.id)}>
                  {d.texto}
                </button>
              </li>
            ))}
          </ul>

          <hr className="mh-corte" />

          <ul className="mh-lista">
            {CATEGORIAS.map(c => (
              <li key={c.id}>
                <button type="button" className="mh-fila" onClick={() => ir("cat", c.id)}>
                  {/* El punto de color es el mismo tono con el que esa
                      categoría se pinta en toda la web. */}
                  <span className="mh-punto" style={{ background: `hsl(${c.hue} 70% 55%)` }} aria-hidden="true" />
                  {lang === "en" ? c.labelEn : c.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}
