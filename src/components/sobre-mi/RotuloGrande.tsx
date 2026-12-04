"use client";

import { useEffect, useRef, useState } from "react";
import { useLang } from "@/components/shared/useLang";
import "./RotuloGrande.css";

// EL RÓTULO GRANDE DE LA HOME.
//
// En las páginas de proyecto cada apartado se encabeza con una pastilla
// pequeña y su filete —RotuloSeccion—, que es lo que pide una página de
// lectura: no robarle sitio a lo que viene. La home es otra cosa. Ahí no se
// lee, se recorre, y el nombre del apartado tiene que verse de lejos y
// aguantar hasta el siguiente, como la pestaña de un archivador.
//
// De ahí las cuatro decisiones:
//
//  · TAMAÑO DE PORTADA. El mismo registro que «sergiosamente», que es la voz
//    con la que esta página habla de sí misma.
//  · LA PRIMERA LETRA EN LA CURSIVA DE LA MARCA, igual que los titulares con
//    capitular del resto del sitio. Es lo que lo ata al conjunto y evita que
//    sea solo texto grande.
//  · SE QUEDA CLAVADO EN MEDIO DE LA PANTALLA. El rótulo es pegajoso dentro de
//    su apartado, así que las tarjetas le pasan por encima mientras se baja y
//    lo suelta justo al empezar el siguiente. La página gana una referencia de
//    dónde se está sin tener que poner ningún índice.
//  · Y AL CLAVARSE SE APAGA, hasta la misma tinta floja que «sergiosamente».
//    Mientras entra es un título y se lee; una vez detrás de las tarjetas ya
//    ha dicho lo que tenía que decir, y a plena tinta asomando entre los
//    huecos competía con ellas.
//
// Es cliente y no servidor por dos cosas: la capitular hay que recortarla del
// texto del idioma que esté puesto, y hay que saber cuándo el rótulo se ha
// quedado clavado, que es lo que CSS por sí solo no cuenta.
export default function RotuloGrande({ es, en }: { es: string; en: string }) {
  const lang = useLang();
  const texto = lang === "en" ? en : es;

  // La capitular se saca buscando la primera LETRA y no el primer carácter:
  // «¿Qué puedo hacer por ti?» empieza por un signo, y hacer del signo la
  // capitular dejaba una marca suelta en cursiva delante de la palabra. Es el
  // mismo criterio que sigue DropcapTitle, de donde viene el recurso.
  const i = texto.search(/\p{L}/u);
  const corte = i < 0 ? 0 : i;

  // SABER SI ESTÁ CLAVADO, SIN ESCUCHAR EL SCROLL.
  //
  // Delante del rótulo va una marca vacía que sí corre con la página. El
  // observador mira una franja que empieza más arriba que el centro —de ahí
  // el margen negativo—, así que la marca deja de verse cuando ya ha subido
  // bastante por encima de donde el rótulo se paró. Un listener de scroll
  // habría hecho el mismo trabajo preguntando en cada fotograma.
  //
  // LA FRANJA LLEGA AL 28 % Y NO AL 50 %, que sería el sitio exacto donde el
  // rótulo se clava, porque apagarlo justo al clavarse era apagarlo nada más
  // terminar de aparecer: se leía un instante y ya estaba gris. Con la franja
  // más alta aguanta a plena tinta un cuarto de pantalla más de recorrido.
  const marcaRef = useRef<HTMLSpanElement>(null);
  const finRef = useRef<HTMLSpanElement>(null);
  const [pegado, setPegado] = useState(false);
  const [yendose, setYendose] = useState(false);

  useEffect(() => {
    const marca = marcaRef.current;
    const fin = finRef.current;
    if (!marca || !fin || typeof IntersectionObserver === "undefined") return;

    const obs = new IntersectionObserver(
      ([e]) => setPegado(!e.isIntersecting),
      { rootMargin: "-28% 0px 0px 0px", threshold: 0 }
    );
    obs.observe(marca);

    // Y CUÁNDO SE VA. La segunda marca está pegada al final del apartado, y
    // en cuanto entra en la franja que hay justo debajo del centro es que el
    // final está cerca: el rótulo empieza a irse ahí, antes de que llegue el
    // siguiente, en vez de desengancharse de golpe.
    //
    // LA FRANJA ES ESTRECHA —del centro a poco más abajo, unos doscientos
    // píxeles— y no la mitad de abajo entera. Con media pantalla de aviso,
    // «Mis herramientas», que mide menos que eso, tenía el final siempre
    // dentro y su rótulo no llegaba a verse nunca.
    //
    // La condición lleva un «o ya ha pasado» porque si no, al cruzar la marca
    // el centro dejaría de verse y el rótulo volvería a encenderse justo
    // mientras se va, que es el parpadeo que se quería evitar.
    const obsFin = new IntersectionObserver(
      ([e]) => setYendose(e.isIntersecting || e.boundingClientRect.top < window.innerHeight / 2),
      { rootMargin: "-50% 0px -22% 0px", threshold: 0 }
    );
    obsFin.observe(fin);

    return () => { obs.disconnect(); obsFin.disconnect(); };
  }, []);

  return (
    <>
      <span className="rg-marca" ref={marcaRef} aria-hidden="true" />
      {/* TRES CAJAS. La de fuera es la que se queda clavada, la de en medio la
          que sube el rótulo media altura para que el centro del texto caiga en
          el centro de la pantalla, y la de dentro la que se anima al entrar.
          Si se juntaran, el `transform` de una le borraría el de la otra, y el
          de la entrada además convertiría al rótulo en el marco de referencia
          de sí mismo y `sticky` dejaría de agarrarse a la pantalla. */}
      {/* Pegada al final del apartado, para avisar de que se acaba. */}
      <span className="rg-fin" ref={finRef} aria-hidden="true" />
      <div className={`rg-pinza${pegado ? " esta-pegado" : ""}${yendose ? " se-va" : ""}`}>
        <div className="rg-centro">
          <h2 className="rg-titulo" data-revelar aria-label={texto}>
            <span aria-hidden="true">
              {texto.slice(0, corte)}
              <span className="rg-inicial">{texto.slice(corte, corte + 1)}</span>
              {texto.slice(corte + 1)}
            </span>
          </h2>
        </div>
      </div>
    </>
  );
}
