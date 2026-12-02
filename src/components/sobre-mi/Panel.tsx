"use client";

import Link from "next/link";
import { useRef } from "react";
import LangText from "@/components/shared/LangText";
import RotuloSeccion from "@/components/shared/RotuloSeccion";
import { TOOLS } from "@/components/shared/ToolIcons";
import { CATEGORIAS, PROYECTOS, rutaDe } from "@/components/shared/proyectos";
import FiguraGirando from "./FiguraGirando";
import NombreScript from "./NombreScript";
import { useRevelado } from "./useRevelado";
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
// Las vueltas son distintas y de signo contrario entre vecinas: con el mismo
// giro parecerían una sola pieza repetida dando vueltas a la vez.
const ADORNOS = [
  { n: 1, vueltas: 0.8, clase: "sm-adorno-1" },
  { n: 6, vueltas: -0.5, clase: "sm-adorno-2" },
  { n: 3, vueltas: 0.6, clase: "sm-adorno-3" },
  { n: 9, vueltas: -0.9, clase: "sm-adorno-4" },
  { n: 8, vueltas: 1.1, clase: "sm-adorno-5" },
];

// Lo que puedo hacer por ti. Son las categorías del portfolio menos Iberdrola,
// que no es una disciplina sino un cliente: en una lista de servicios estaría
// contestando a otra pregunta.
const SERVICIOS: { id: string; es: string; en: string }[] = [
  { id: "branding", es: "La identidad de una marca: el nombre puesto en pie, el logo, el color, la letra y las reglas para que nada se descoloque después.", en: "A brand's identity: the name set on its feet, the logo, the colour, the type and the rules that keep it from drifting later." },
  { id: "motion", es: "Darle movimiento a lo que ya existe. Cabeceras, piezas para redes y todo lo que se entiende mejor cuando se mueve que cuando está quieto.", en: "Setting what already exists in motion. Titles, social pieces and anything that reads better moving than still." },
  { id: "uiux", es: "Pantallas que se usan sin manual. Prototipos, sistemas de diseño y la parte aburrida que hace que lo demás funcione.", en: "Screens you use without a manual. Prototypes, design systems and the boring part that makes the rest work." },
  { id: "3d", es: "Volumen, materiales y luz. Para cuando una idea necesita una tercera dimensión y no un dibujo de una.", en: "Volume, materials and light. For when an idea needs a third dimension and not a drawing of one." },
  { id: "editorial", es: "Lo impreso y lo que se lee seguido: libros, discos, catálogos. Retícula, jerarquía y respeto por el blanco.", en: "Print and anything read at length: books, records, catalogues. Grid, hierarchy and respect for white space." },
  { id: "fotografia", es: "La imagen propia, desde el disparo hasta el revelado, para no depender siempre de un banco de fotos.", en: "Your own imagery, from the shot to the edit, so you don't always depend on a stock library." },
];

// El archivo visual: las portadas de todos los proyectos, en el orden en que
// están los proyectos. Sin títulos a propósito; esto es una pared de imágenes,
// no un índice, y para eso ya están las cápsulas de arriba.
const ARCHIVO = CATEGORIAS.flatMap(cat =>
  (PROYECTOS[cat.id] ?? [])
    .filter(p => p.cover)
    .map(p => ({ clave: `${cat.id}-${p.slug}`, ruta: rutaDe(cat.id, p.slug), cover: p.cover!, titulo: p.title }))
);

// Sobre qué piezas del archivo se pone una figura girando. Van salteadas: una
// encima de cada imagen sería un estampado, y lo que se busca es que parezca
// que alguna se ha quedado ahí pegada.
const FIGURAS_DEL_ARCHIVO: Record<number, { n: number; vueltas: number }> = {
  2: { n: 7, vueltas: 0.7 },
  5: { n: 2, vueltas: -0.8 },
  9: { n: 10, vueltas: 0.9 },
  14: { n: 5, vueltas: -0.6 },
};

export default function PanelSobreMi({
  onCategoria,
  onContacto,
}: {
  /** Abrir una categoría del portfolio. Lo resuelve la home, que es quien manda
   *  sobre qué panel se ve. */
  onCategoria?: (id: string) => void;
  onContacto?: () => void;
}) {
  const raiz = useRef<HTMLDivElement>(null);
  useRevelado(raiz);

  return (
    <div className="sobremi-portada" ref={raiz}>
      {/* ── Quién soy ────────────────────────────────────────────────────── */}
      <section className="sm-portada">
        {/* El nombre va DETRÁS de la foto y se lee a medias, que es lo que hace
            que la foto parezca estar delante de algo y no pegada en el vacío.
            Para quien no ve la pantalla es texto normal y corriente. */}
        <h1 className="sm-nombre">
          <NombreScript />
        </h1>

        {ADORNOS.map(a => (
          <FiguraGirando key={a.clase} n={a.n} vueltas={a.vueltas} className={a.clase} />
        ))}

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="sm-foto"
          src="/sobre-mi/figura-grande.webp"
          alt="Sergio, con cascos y gafas de sol"
          width={1400}
          height={1400}
        />

        <div className="sm-saludo">
          <p className="sm-hola">
            <LangText es="Hola, soy Sergio" en="Hi, I'm Sergio" />
          </p>
          <p className="sm-lema">
            <LangText
              es="Diseño para que te miren. Y lo cuento para que te elijan."
              en="I design to get you noticed. And I tell it so you get chosen."
            />
          </p>
        </div>
      </section>

      {/* ── El resumen y la puerta al texto largo ────────────────────────── */}
      <section className="sm-resumen" data-revelar>
        <p className="sm-resumen-texto">
          <LangText
            es="Llevo desde crío preguntándome quién eligió esa tipografía. Hoy soy diseñador gráfico y hago contenido para particulares y para empresas como Iberdrola, donde llevo dos años aprendiendo de todo, de la edición al diseño de producto. Lo que más me engancha es darle vida a lo que ya existe y encontrar la forma más clara de contarlo."
            en="I've been asking who picked that typeface since I was a kid. Today I'm a graphic designer making work for individuals and for companies like Iberdrola, where I've spent two years learning a bit of everything, from editing to product design. What hooks me most is bringing what already exists to life and finding the clearest way to tell it."
          />
        </p>
        <Link href="/mas-sobre-mi" className="sm-boton">
          <LangText es="Más sobre mí" en="More about me" />
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M5 12h13M12 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Link>
      </section>

      {/* ── Qué sé hacer ─────────────────────────────────────────────────── */}
      <section className="sm-seccion" data-revelar>
        <RotuloSeccion es="¿Qué puedo hacer por ti?" en="What can I do for you?" />
        <div className="sm-servicios">
          {SERVICIOS.map((s, i) => {
            const cat = CATEGORIAS.find(c => c.id === s.id);
            if (!cat) return null;
            return (
              <button
                key={s.id}
                type="button"
                className="sm-servicio"
                data-revelar
                // El retraso escalonado hace que entren en cascada y no las seis
                // de golpe. Va en el estilo porque es un número por tarjeta.
                style={{
                  ["--sm-retraso" as string]: `${i * 70}ms`,
                  ["--sm-tono" as string]: `hsl(${cat.hue} 70% 55%)`,
                }}
                onClick={() => onCategoria?.(s.id)}
              >
                <span className="sm-servicio-nombre">
                  <LangText es={cat.label} en={cat.labelEn} />
                </span>
                <span className="sm-servicio-texto">
                  <LangText es={s.es} en={s.en} />
                </span>
                <span className="sm-servicio-ver">
                  <LangText es="Ver proyectos" en="See projects" />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* ── Qué he hecho ─────────────────────────────────────────────────── */}
      <section className="sm-seccion" data-revelar>
        <RotuloSeccion es="Archivo visual" en="Visual archive" />
        <div className="sm-archivo">
          {ARCHIVO.map((pieza, i) => {
            const figura = FIGURAS_DEL_ARCHIVO[i];
            return (
              <Link
                key={pieza.clave}
                href={pieza.ruta}
                className="sm-pieza"
                data-revelar
                style={{ ["--sm-retraso" as string]: `${(i % 4) * 80}ms` }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={pieza.cover} alt={pieza.titulo} loading="lazy" />
                {figura ? (
                  <FiguraGirando n={figura.n} vueltas={figura.vueltas} className="sm-pieza-figura" />
                ) : null}
              </Link>
            );
          })}
        </div>
      </section>

      {/* ── Con qué lo hago ──────────────────────────────────────────────── */}
      <section className="sm-seccion" data-revelar>
        <RotuloSeccion es="Mis herramientas" en="My creative toolkit" />
        <div className="sm-herramientas">
          {TOOLS.map((t, i) => (
            <div
              key={t.name}
              className="sm-herramienta"
              data-revelar
              style={{ ["--sm-retraso" as string]: `${(i % 5) * 60}ms`, ["--brand" as string]: t.brand }}
            >
              <span className="sm-herramienta-icono">{t.node}</span>
              <span className="sm-herramienta-nombre">{t.name}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ── Cómo seguimos ────────────────────────────────────────────────── */}
      <section className="sm-conectar" data-revelar>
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
          <LangText es="Hablemos" en="Let's connect" />
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M5 12h13M12 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </section>
    </div>
  );
}
