"use client";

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
// De ahí las tres decisiones:
//
//  · TAMAÑO DE PORTADA. El mismo registro que «sergiosamente», que es la voz
//    con la que esta página habla de sí misma.
//  · LA PRIMERA LETRA EN LA CURSIVA DE LA MARCA, igual que los titulares con
//    capitular del resto del sitio. Es lo que lo ata al conjunto y evita que
//    sea solo texto grande.
//  · SE QUEDA CLAVADO. El rótulo es pegajoso dentro de su apartado, así que
//    las tarjetas le pasan por encima mientras se baja y lo suelta justo al
//    empezar el siguiente. La página gana una referencia de dónde se está sin
//    tener que poner ningún índice.
//
// Es cliente y no servidor porque la capitular hay que recortarla del texto
// del idioma que esté puesto, y eso solo se sabe aquí: LangText entrega una
// cadena ya elegida, no deja partirla.
export default function RotuloGrande({ es, en }: { es: string; en: string }) {
  const lang = useLang();
  const texto = lang === "en" ? en : es;

  // La capitular se saca buscando la primera LETRA y no el primer carácter:
  // «¿Qué puedo hacer por ti?» empieza por un signo, y hacer del signo la
  // capitular dejaba una marca suelta en cursiva delante de la palabra. Es el
  // mismo criterio que sigue DropcapTitle, de donde viene el recurso.
  const i = texto.search(/\p{L}/u);
  const corte = i < 0 ? 0 : i;

  return (
    // DOS CAJAS Y NO UNA, por la misma razón que en las piezas del archivo: la
    // de fuera es la que se queda clavada y la de dentro la que se anima. Si
    // fueran la misma, el `transform` de la entrada convertiría al rótulo en
    // el marco de referencia de sí mismo y `sticky` dejaría de agarrarse a la
    // pantalla.
    <div className="rg-pinza">
      <h2 className="rg-titulo" data-revelar aria-label={texto}>
        <span aria-hidden="true">
          {texto.slice(0, corte)}
          <span className="rg-inicial">{texto.slice(corte, corte + 1)}</span>
          {texto.slice(corte + 1)}
        </span>
      </h2>
    </div>
  );
}
