"use client";

import Link from "next/link";
import { useRef } from "react";
import LangText from "@/components/shared/LangText";
import RotuloSeccion from "@/components/shared/RotuloSeccion";
import MarcoHormigas from "@/components/shared/MarcoHormigas";
import MeshGradient from "@/components/shared/MeshGradient";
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
// `acercar` y `escala` son lo que hace que la portada se mueva y no solo gire:
// al bajar, las cuatro se arriman al centro —cada una desde su lado, que lo
// averiguan solas— y dos crecen mientras las otras dos encogen. Si todas
// hicieran lo mismo sería un zoom; haciendo lo contrario, es profundidad.
const DETRAS = [
  { n: 3, vueltas: 0.6, clase: "sm-adorno-1", acercar: 90, escala: -0.3 },
  { n: 6, vueltas: -0.5, clase: "sm-adorno-2", acercar: 120, escala: 0.34 },
];
const DELANTE = [
  // La 2 y no la 1: la 1 es un bultito redondo y la 3, que va detrás, es otro
  // bultito redondo. Juntas en la misma pantalla parecían la misma figura
  // pintada de dos colores. La 2 es una cruz de cuatro pétalos y se distingue
  // de lejos. El rosa se queda, que ese sí hacía falta.
  { n: 2, color: "#db2777", vueltas: 0.8, clase: "sm-adorno-3", acercar: 110, escala: 0.28 },
  { n: 8, vueltas: -1.0, clase: "sm-adorno-4", acercar: 80, escala: -0.26 },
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
  { id: "branding",   figura: 2,  desliz: 76,  giro: -2.2 },
  { id: "motion",     figura: 6,  desliz: -58, giro: 1.6 },
  { id: "uiux",       figura: 9,  desliz: 96,  giro: -1.2 },
  { id: "3d",         figura: 3,  desliz: -82, giro: 2.4 },
  { id: "editorial",  figura: 10, desliz: 64,  giro: -1.8 },
  { id: "fotografia", figura: 5,  desliz: -70, giro: 1.2 },
];

// LAS PIEZAS DE LA PARED QUE NO USAN LA PORTADA DEL PROYECTO.
//
// La portada está pensada para la TARJETA: apaisada en 5:4, con el nombre
// legible en pequeño. En una pared de imágenes sueltas, donde cada pieza se
// mira por sí misma, hay trabajos que se enseñan mejor con otra toma, y casi
// siempre en vertical.
//
// Por eso aquí la imagen va con SU proporción y no con la que le tocaría por
// sitio en la composición: recortar un cartel para que entre en un hueco es
// deshacer el encuadre que alguien eligió.
//
// Solo cambia en la pared. La portada del proyecto se queda como está, que es
// la que sale en las parrillas de categoría.
const MURO: Record<string, { archivo: string; formato: string }> = {
  "/uiux/espacio-vacio": { archivo: "espacio-vacio-app", formato: "817 / 1100" },
  "/branding/yelmo-cines": { archivo: "yelmo-menu", formato: "770 / 1100" },
  "/motion/yelmo-cines": { archivo: "yelmo-sirenita", formato: "618 / 1100" },
  "/branding/el-arte-del-miedo": { archivo: "arte-del-miedo-cartel", formato: "839 / 1100" },
  "/motion/el-arte-del-miedo": { archivo: "arte-del-miedo-marco", formato: "1100 / 1069" },
  // La luz entre lamas estaba en motion por una suposición mía y ahí va el
  // marco, así que se queda en la tercera cara del mismo proyecto. Si va a
  // otro sitio, se cambia la línea.
  "/uiux/el-arte-del-miedo": { archivo: "arte-del-miedo-luz", formato: "1100 / 961" },
  "/fotografia/afiche-orquesta-tokio": { archivo: "tokio-cabaret", formato: "1100 / 764" },
};

// El archivo visual: las portadas de todos los proyectos, en el orden en que
// están los proyectos. Sin títulos a propósito; esto es una pared de imágenes,
// no un índice, y para eso ya están las cápsulas de arriba.
const ARCHIVO = CATEGORIAS.flatMap(cat =>
  (PROYECTOS[cat.id] ?? [])
    .filter(p => p.cover)
    .map(p => {
      const ruta = rutaDe(cat.id, p.slug);
      const propia = MURO[ruta];
      return {
        clave: `${cat.id}-${p.slug}`,
        ruta,
        cover: propia ? `/archivo/${propia.archivo}.webp` : p.cover!,
        formato: propia?.formato,
        titulo: p.title,
      };
    })
);

// Sobre qué piezas del archivo se pone una figura girando. Van salteadas: una
// encima de cada imagen sería un estampado, y lo que se busca es que parezca
// que alguna se ha quedado ahí pegada.
const FIGURAS_DEL_ARCHIVO: Record<number, { n: number; vueltas: number }> = {
  2: { n: 7, vueltas: 0.7 },
  5: { n: 2, vueltas: -0.8 },
  9: { n: 10, vueltas: 0.9 },
  12: { n: 1, vueltas: 0.5 },
  14: { n: 5, vueltas: -0.6 },
  17: { n: 6, vueltas: -1.1 },
};

// Cuánto se mueve cada pieza del archivo y cada herramienta. Es una rueda
// corta de números y no uno por pieza: lo que se busca es que no haya dos
// vecinas iguales, no llevar la cuenta de diecinueve.
// Cuánto se mueve cada pieza de la pared al bajar. Son números grandes a
// propósito: con la pared tan suelta y tan separada, un vaivén de treinta
// píxeles no se ve. En negativo va al revés que la página.
const VAIVEN = [78, -58, 104, -86, 48];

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
// DÓNDE VA CADA PIEZA DE LA PARED.
//
// Colocadas a mano, una por una, y no repartidas por una regla. Lo que se
// busca aquí es que NO se vea una retícula, y cualquier rejilla —por mucho
// que se le metan formatos y sangrados distintos— acaba enseñando la columna.
// Una lista escrita a mano es más larga de leer, pero es la única manera de
// decidir que esta pieza respira y esa otra se solapa con su vecina.
//
// Las tres medidas van en TANTO POR CIENTO del lienzo, no en píxeles: el
// lienzo tiene una proporción fija, así que toda la composición encoge entera
// y en estrecho se ve lo mismo, solo que más pequeño. Con píxeles, al
// estrecharse se habría abierto por las costuras.
//
// Las alturas se afinaron MIDIENDO los solapes en el navegador, no a ojo: con
// diecinueve piezas de siete formatos distintos, mover una de sitio empuja a
// las de debajo y no hay manera de llevarlo en la cabeza.
//
//   izq  = dónde empieza, de 0 a 100
//   alto = a qué altura, de 0 a 100
//   ancho = cuánto ocupa
//   formato = la proporción de la imagen, que le da su altura
const PARED: { izq: number; alto: number; ancho: number; formato: string }[] = [
  { izq: 6,  alto: 0,    ancho: 26, formato: "1 / 1" },
  { izq: 72, alto: 0.8,  ancho: 24, formato: "4 / 5" },
  { izq: 46, alto: 5.6,  ancho: 20, formato: "16 / 11" },
  { izq: 20, alto: 20.1, ancho: 22, formato: "3 / 4" },
  { izq: 52, alto: 15.2, ancho: 26, formato: "5 / 4" },
  { izq: 4,  alto: 34, ancho: 24, formato: "1 / 1" },
  { izq: 34, alto: 36.2, ancho: 20, formato: "9 / 13" },
  { izq: 66, alto: 30.3,   ancho: 26, formato: "4 / 5" },
  { izq: 10, alto: 45, ancho: 28, formato: "16 / 11" },
  { izq: 50, alto: 47.2, ancho: 22, formato: "1 / 1" },
  { izq: 76, alto: 44.9, ancho: 20, formato: "3 / 4" },
  { izq: 6,  alto: 53.9, ancho: 22, formato: "5 / 4" },
  { izq: 32, alto: 56.4, ancho: 26, formato: "4 / 5" },
  { izq: 62, alto: 57.5, ancho: 24, formato: "1 / 1" },
  { izq: 4,  alto: 63.2, ancho: 26, formato: "9 / 13" },
  { izq: 44, alto: 71, ancho: 22, formato: "16 / 11" },
  { izq: 72, alto: 72, ancho: 24, formato: "4 / 5" },
  { izq: 18, alto: 82.4, ancho: 24, formato: "1 / 1" },
  { izq: 48, alto: 87.7, ancho: 28, formato: "5 / 4" },];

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
          <FiguraGirando
            key={a.clase}
            n={a.n}
            vueltas={a.vueltas}
            acercar={a.acercar}
            escala={a.escala}
            className={`${a.clase} es-detras`}
          />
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
          <FiguraGirando
            key={a.clase}
            n={a.n}
            color={a.color}
            vueltas={a.vueltas}
            acercar={a.acercar}
            escala={a.escala}
            className={`${a.clase} es-delante`}
          />
        ))}

        <div className="sm-saludo">
          <p className="sm-hola">
            <LangText es="Hola, soy" en="Hello I'm" />
          </p>
          <p className="sm-yo">Sergio</p>
          <p className="sm-lema">
            <LangText
              es="Me gano la vida fijándome en lo que nadie ve."
              en="I make a living noticing what nobody looks at."
            />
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
            es="Identidad, movimiento y producto. Hago que una idea se vea, se entienda y se recuerde, en ese orden. Lo demás es decoración."
            en="Identity, motion and product. I make an idea get seen, get understood and get remembered, in that order. The rest is decoration."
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
                      className="sm-servicio-hueco"
                    />
                  </span>
                </span>

                {/* La banda del nombre, abajo y a sangre. */}
                <span className="sm-servicio-banda">
                  <LangText es={cat.label} en={cat.labelEn} />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* ── Qué he hecho ─────────────────────────────────────────────────── */}
      <section className="sm-seccion sm-seccion-archivo" data-revelar>
        <RotuloSeccion es="Archivo visual" en="Visual archive" />

        <div className="sm-archivo">
          {ARCHIVO.map((pieza, i) => {
            const figura = FIGURAS_DEL_ARCHIVO[i];
            const sitio = PARED[i % PARED.length];
            return (
              // DOS CAJAS Y NO UNA. La de fuera es la que aparece —sube y se
              // aclara— y la de dentro la que se desliza con el scroll. Si
              // fueran la misma, las dos escribirían en `transform` y la
              // última en llegar borraría a la otra: fue el fallo que dejó
              // las rejillas quietas la primera vez.
              <div
                key={pieza.clave}
                className="sm-pieza-caja"
                data-revelar
                style={{
                  left: `${sitio.izq}%`,
                  top: `${sitio.alto}%`,
                  width: `${sitio.ancho}%`,
                  ["--sm-retraso" as string]: `${(i % 3) * 110}ms`,
                }}
              >
                <Link
                  href={pieza.ruta}
                  className="sm-pieza"
                  data-paralaje={VAIVEN[i % VAIVEN.length]}
                  // La proporción es la de la imagen cuando la trae; si no, la
                  // que le toca por su sitio en la composición.
                  style={{ ["--sm-formato" as string]: pieza.formato ?? sitio.formato }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={pieza.cover} alt={pieza.titulo} loading="lazy" />
                  {figura ? (
                    <FiguraGirando
                      n={figura.n}
                      vueltas={figura.vueltas}
                      acercar={60}
                      escala={0.3}
                      className="sm-pieza-figura"
                    />
                  ) : null}
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── Con qué lo hago ──────────────────────────────────────────────── */}
      <section className="sm-seccion" data-revelar>
        <RotuloSeccion es="Mis herramientas" en="My creative toolkit" />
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
              data-paralaje={VAIVEN[(i + 2) % VAIVEN.length] / 2}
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
          <LangText es="Hablemos" en="Let's connect" />
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M5 12h13M12 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </section>
    </div>
  );
}
