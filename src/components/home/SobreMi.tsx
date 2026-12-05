"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import LangText from "@/components/shared/LangText";
import DropcapTitle from "@/components/shared/DropcapTitle";
import MarcoHormigas from "@/components/shared/MarcoHormigas";
import Bolso from "./Bolso";
import "./SobreMi.css";

// LA FOTO DE «SOBRE MÍ».
//
// Tres retratos que se van turnando, y nada más. Antes esto era un montaje de
// tres capas —la calle de fondo, unas figuras de colores en medio y yo
// recortado delante— y tenía sentido cuando la foto era un recorte: las
// figuras se veían POR DETRÁS de mí, como pintadas en la pared. Con un
// retrato de estudio, opaco y a sangre, las figuras solo se veían si se le
// dejaba un margen alrededor, y entonces parecían un marco de colores y no
// parte de la escena. Fuera.

// LOS RETRATOS, que se van turnando igual que las figuras pero mucho más
// despacio. Son tres gestos de la misma cara, no tres fotos distintas: lo que
// se busca es que parezca que alguien se mueve al otro lado, no un pase de
// diapositivas.
//
// Van por delante de las figuras, que antes quedaban entre el fondo de calle y
// el recorte. Ahora el retrato es opaco y llena el cuadro, así que las figuras
// se ven por donde siempre se vieron de verdad: asomando por los lados.
const RETRATOS = [1, 2, 3].map(n => `/sobre-mi/retrato-${n}.webp`);

// Lo que dura cada gesto. Corto y con el cambio SECO, sin fundido: tres fotos
// del mismo encuadre pasando a esta velocidad se leen como una sola persona
// moviéndose, que es lo que hace un flipbook. Con un fundido de por medio
// volvería a parecer un pase de diapositivas.
const CADENCIA_RETRATO = 1100;

// El saludo, según la hora de QUIEN MIRA —su reloj, no el mío—. Los tramos son
// los de uso en español, que no coinciden con los ingleses: aquí la tarde
// empieza después de comer y la noche cuando se cena; allí la «afternoon» va del
// mediodía a las seis y luego es «evening».
//
// Sin el signo de apertura: la capitular es la primera letra y delante de ella
// no va nada, que es como está dibujado el título.
function saludo(hora: number) {
  if (hora >= 6 && hora < 14) return { es: "Buenos días!", en: "Good morning!" };
  if (hora >= 14 && hora < 21) return { es: "Buenas tardes!", en: "Good afternoon!" };
  return { es: "Buenas noches!", en: "Good evening!" };
}

export default function SobreMi() {
  const [retrato, setRetrato] = useState(0);
  // La hora no se sabe hasta que la página está en el navegador: en el servidor
  // no hay reloj del visitante, y adivinarla allí daría un saludo que cambia
  // solo al cargar. Hasta entonces, el título va vacío pero ocupando su sitio,
  // así que no hay salto.
  const [hora, setHora] = useState<number | null>(null);
  // La rueda se puede parar: hay quien no quiere movimiento en pantalla
  // mientras lee, y el botón aparece al pasar por encima de la foto.
  const [pausado, setPausado] = useState(false);

  useEffect(() => setHora(new Date().getHours()), []);

  useEffect(() => {
    // Quien pide menos movimiento se queda con un solo retrato, quieto. Una
    // cara cambiando cada segundo es justo lo que molesta a quien lo pide.
    if (pausado) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(
      () => setRetrato((i) => (i + 1) % RETRATOS.length),
      CADENCIA_RETRATO
    );
    return () => clearInterval(id);
  }, [pausado]);

  return (
    <div className="sobremi">
      {/* LA CARA Y EL SALUDO, FUERA DE LA CAJA.
          La foto vivía DENTRO del recuadro de guiones, flotando en su esquina
          de arriba a la izquierda, y el marco tenía que abrirle un mordisco
          para no cruzarla: era un componente entero —MarcoRecortado— dedicado
          a medir ese hueco y volver a dibujarlo cada vez que cambiaba el
          idioma, el cuerpo de letra o el ancho. Con la foto fuera, el marco
          vuelve a ser lo que es, un rectángulo, y ese apaño sobra.
          Y el saludo sale con ella, a cuerpo de titular: es lo primero que
          dice la página al entrar y dentro de la caja iba al tamaño de un
          epígrafe, por debajo de lo que pesa. */}
      <div className="sobremi-cabecera">
      {/* Toda la foto para y arranca la rueda. El botón de la esquina sigue
            estando —es lo que se ve y lo que responde al teclado—, pero el blanco
            de pulsación es la imagen entera, que es lo que la mano espera cuando
            hay algo moviéndose delante. */}
        <div className="sobremi-foto" onClick={() => setPausado(p => !p)}>
          {/* Los tres retratos, uno encima de otro y turnándose con un fundido.
              Se pintan los tres a la vez y solo cambia cuál se ve: cambiando el
              `src` de uno solo, la primera vuelta iría a tirones porque cada
              archivo llegaría cuando le tocase. */}
          {RETRATOS.map((src, i) => (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              key={src}
              className={`sobremi-capa es-retrato${i === retrato ? " es-visible" : ""}`}
              src={src}
              /* Solo el primero se nombra: son la misma persona y leer tres
                 veces la misma descripción no añade nada. */
              alt={i === 0 ? "Sergio, de frente, con gafas" : ""}
              aria-hidden={i === 0 ? undefined : true}
            />
          ))}

          {/* El botón asoma al pasar por encima de la foto, y se queda a la vista
              mientras está parada, que si no no habría manera de volver a
              arrancarla. */}
          <button
            type="button"
            className={`sobremi-pausa${pausado ? " es-pausado" : ""}`}
            onClick={(e) => {
              // Sin esto el clic contaría dos veces —aquí y en la foto— y se
              // quedaría todo igual.
              e.stopPropagation();
              setPausado((p) => !p);
            }}
            aria-pressed={pausado}
            aria-label={pausado ? "Reanudar los gestos" : "Parar los gestos"}
          >
            <span className="sobremi-pausa-texto">
              {pausado ? "Reanudar" : "Parar"}
            </span>
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              {pausado ? (
                <path d="M9 6.5 L18 12 L9 17.5 Z" fill="currentColor" />
              ) : (
                <>
                  <rect x="8.5" y="7" width="2.5" height="10" fill="currentColor" />
                  <rect x="13" y="7" width="2.5" height="10" fill="currentColor" />
                </>
              )}
            </svg>
          </button>
        </div>

        {/* Con la capitular script, como los demás títulos del sitio. */}
        <h2 className="sobremi-titulo">
          {hora === null ? null : (
            <DropcapTitle es={saludo(hora).es} en={saludo(hora).en} />
          )}
        </h2>
      </div>

      <div className="sobremi-texto">
        <MarcoHormigas />
        <p>
          <LangText
            es="Soy **Sergio Martín Barahona**, diseñador gráfico formado en la Escuela Superior de Diseño en Madrid (ESD Madrid)."
            en="I'm **Sergio Martín Barahona**, a graphic designer trained at the Escuela Superior de Diseño in Madrid (ESD Madrid)."
          />
        </p>
        <p>
          <LangText
            es="Desde muy joven, mientras en clase me explicaban el origen de la vida o el verbo «to be», yo iba por otro lado. Me preguntaba quién habría diseñado la portada de aquel workbook, quién habría elegido esa tipografía tan fea del cartel de la sala de profesores, o por qué el cartón de leche del desayuno tenía ese logo y no otro. Años después descubrí que comunicar de forma visual tenía un nombre, y ese nombre era **diseño gráfico**."
            en="From early on, while class was busy explaining the origin of life or the verb “to be”, my head was somewhere else. I wondered who had designed the cover of that workbook, who had picked the ugly typeface on the staff-room notice, or why the breakfast milk carton carried that logo and not another. Years later I found out that communicating visually had a name, and that name was **graphic design**."
          />
        </p>
        <p>
          <LangText
            es="Lo que empezó como un entretenimiento y algún favor a amigos y familiares terminó convirtiéndose en mi profesión. Hoy trabajo creando contenido para particulares y empresas como **Iberdrola**, donde llevo los dos últimos años aprendiendo de todo, desde edición y motion hasta diseño de producto. Photoshop, Illustrator e InDesign para lo editorial, After Effects para dar movimiento, Figma para diseño de producto y Blender para todo lo que necesita una tercera dimensión, son las herramientas con las que trabajo casi a diario."
            en="What started as a pastime and the odd favour for friends and family ended up becoming my profession. Today I make content for individuals and for companies like **Iberdrola**, where I've spent the last two years learning a bit of everything, from editing and motion to product design. Photoshop, Illustrator and InDesign for editorial work, After Effects to set things moving, Figma for product design and Blender for anything that needs a third dimension: those are the tools I work with almost every day."
          />
        </p>
        <p>
          <LangText
            es="Aunque el diseño gráfico en general me apasiona, lo que más me engancha es darle vida a piezas que ya existen, el motion, el diseño de producto como mi propio portfolio, y encontrar la forma más clara, accesible y atractiva de comunicar algo."
            en="Graphic design as a whole is what I love, but what hooks me most is bringing existing pieces to life: motion, product design —this very portfolio, for instance— and finding the clearest, most accessible and most appealing way to say something."
          />
        </p>
        <p>
          <LangText
            es="Me queda muchísimo por aprender de un oficio que no para de reinventarse, y ahí sumo la **IA** como una herramienta más en la caja, no para que piense por mí, sino para moverme más rápido mientras sigo siendo yo quien decide hacia dónde va cada proyecto."
            en="There's a huge amount left to learn in a craft that keeps reinventing itself, and there I count **AI** as one more tool in the box —not to think for me, but to move faster while I'm still the one deciding where each project goes."
          />
        </p>
        {/* El cierre es la única parte de la carta que PIDE algo, así que la
            petición es un enlace y no una indicación de dónde mirar. Antes
            decía «el botón de Contacto de arriba», que era verdad cuando esto
            vivía dentro de la home y dejó de serlo al sacarlo a su página. */}
        <p>
          <LangText
            es="Y si después de leer todo esto piensas que encajamos, "
            en="And if after reading all this you think we'd get on, "
          />
          <Link className="sobremi-cierre" href="/?panel=contacto">
            <LangText es="¡contacta conmigo!" en="get in touch!" />
          </Link>
        </p>
      </div>

      {/* Y DESPUÉS DE LA CARTA, LAS COSAS, pero FUERA de la caja de la carta.
          Estaba dentro y no funcionaba: el marco de guiones en marcha es el
          hilo que envuelve un texto, y metiendo la bandeja dentro parecía un
          párrafo más en vez de otra manera de contar lo mismo. Aquí es un
          apartado suyo, sin marco y sin rótulo. Ver Bolso.tsx. */}
      <Bolso />
    </div>
  );
}
