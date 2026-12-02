"use client";

import Link from "next/link";
import { useRef } from "react";
import LangText from "@/components/shared/LangText";
import RotuloSeccion from "@/components/shared/RotuloSeccion";
import MeshGradient from "@/components/shared/MeshGradient";
import { TOOLS } from "@/components/shared/ToolIcons";
import { CATEGORIAS, PROYECTOS, rutaDe } from "@/components/shared/proyectos";
import FiguraGirando from "./FiguraGirando";
import NombreScript from "./NombreScript";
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
const DETRAS = [
  { n: 3, vueltas: 0.6, clase: "sm-adorno-1" },
  { n: 6, vueltas: -0.5, clase: "sm-adorno-2" },
];
const DELANTE = [
  { n: 1, vueltas: 0.8, clase: "sm-adorno-3" },
  { n: 8, vueltas: -1.0, clase: "sm-adorno-4" },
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
const SERVICIOS: { id: string; desliz: number }[] = [
  { id: "branding", desliz: 46 },
  { id: "motion", desliz: -34 },
  { id: "uiux", desliz: 58 },
  { id: "3d", desliz: -50 },
  { id: "editorial", desliz: 38 },
  { id: "fotografia", desliz: -42 },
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

// Cuánto se mueve cada pieza del archivo y cada herramienta. Es una rueda
// corta de números y no uno por pieza: lo que se busca es que no haya dos
// vecinas iguales, no llevar la cuenta de diecinueve.
const VAIVEN = [34, -26, 48, -40, 22];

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
  useParalaje(raiz);

  return (
    <div className="sobremi-portada" ref={raiz}>
      {/* ── Quién soy ────────────────────────────────────────────────────── */}
      <section className="sm-portada">
        {/* El nombre va ARRIBA DEL TODO y la foto le pisa la mitad de abajo.
            Para quien no ve la pantalla es texto normal y corriente. */}
        <h1 className="sm-nombre">
          <NombreScript />
        </h1>

        {DETRAS.map(a => (
          <FiguraGirando key={a.clase} n={a.n} vueltas={a.vueltas} className={`${a.clase} es-detras`} />
        ))}

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="sm-foto"
          src="/sobre-mi/figura-grande.webp"
          alt="Sergio, con cascos y gafas de sol"
          width={1400}
          height={1400}
        />

        {DELANTE.map(a => (
          <FiguraGirando key={a.clase} n={a.n} vueltas={a.vueltas} className={`${a.clase} es-delante`} />
        ))}

        <div className="sm-saludo">
          <p className="sm-hola">
            <LangText es="Hola, soy" en="Hello I'm" />
          </p>
          <p className="sm-yo">Sergio</p>
          <p className="sm-lema">
            <LangText es="Diseño para que te miren." en="I design to get you noticed." />
            <br />
            <LangText es="Y lo cuento para que te elijan." en="And I tell it so you get chosen." />
          </p>
        </div>
      </section>

      {/* ── El resumen y la puerta al texto largo ────────────────────────── */}
      <section className="sm-resumen" data-revelar>
        {/* En cuerpo grande y no en párrafo de lectura: es lo primero que se lee
            después de la foto, así que tiene que pesar lo mismo que ella.
            
            Y dice lo que SÉ HACER, no de dónde vengo. La historia personal
            —el niño que miraba las portadas— es buena y está entera en
            /mas-sobre-mi, pero quien llega aquí por un encargo necesita antes
            saber qué sale de trabajar conmigo. */}
        <p className="sm-resumen-texto">
          <LangText
            es="Combino el diseño gráfico con el movimiento y el diseño de producto para entregar piezas visualmente sólidas y alineadas con lo que cada marca necesita decir. Mi trabajo se apoya en la claridad, la coherencia y la estructura, para que cada solución sea tan cuidada como eficaz."
            en="I combine graphic design with motion and product design to deliver work that is visually strong and aligned with what each brand needs to say. My work rests on clarity, consistency and structure, so that every solution is as carefully made as it is effective."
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
            const tono = `hsl(${cat.hue} 70% 55%)`;
            return (
              <button
                key={s.id}
                type="button"
                className="sm-servicio"
                data-revelar
                data-paralaje={s.desliz}
                // El retraso escalonado hace que entren en cascada y no las seis
                // de golpe. Va en el estilo porque es un número por tarjeta.
                style={{ ["--sm-retraso" as string]: `${i * 70}ms` }}
                onClick={() => onCategoria?.(s.id)}
              >
                {/* El degradado es el fondo de la tarjeta, y se mueve de verdad:
                    es el mismo lienzo que llevan las tarjetas de proyecto, así
                    que las dos familias se reconocen como de la misma casa. */}
                <MeshGradient
                  colores={[tono, `hsl(${(cat.hue + 38) % 360} 72% 62%)`, `hsl(${(cat.hue + 330) % 360} 65% 48%)`]}
                  velocidadReposo={0.05}
                  velocidadHover={0.4}
                  suavizado={0.5}
                  escala={1.1}
                  selectorEscucha=".sm-servicio"
                />
                <span className="sm-servicio-nombre">
                  <LangText es={cat.label} en={cat.labelEn} />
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
                data-paralaje={VAIVEN[i % VAIVEN.length]}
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
              data-paralaje={VAIVEN[(i + 2) % VAIVEN.length]}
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
