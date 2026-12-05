"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import LangText from "@/components/shared/LangText";
import DropcapTitle from "@/components/shared/DropcapTitle";
import MarcoRecortado from "@/components/shared/MarcoRecortado";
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
// El saludo está GUARDADO, no borrado: va a volver, pero todavía no sabemos
// dónde. Encima de la carta se comía la entrada. Para devolverlo, poner esto
// en `true`.
const SE_VE_EL_SALUDO = false;

function saludo(hora: number) {
  if (hora >= 6 && hora < 14) return { es: "Buenos días!", en: "Good morning!" };
  if (hora >= 14 && hora < 21) return { es: "Buenas tardes!", en: "Good afternoon!" };
  return { es: "Buenas noches!", en: "Good evening!" };
}

export default function SobreMi() {
  const [retrato, setRetrato] = useState(0);
  // El marco necesita saber dónde está la foto para esquivarla.
  const foto = useRef<HTMLDivElement>(null);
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
      {/* LA FOTO SE QUEDA DONDE ESTABA: flotando en la esquina de arriba a la
          izquierda, con el texto rodeándola como en una revista. Lo que no
          puede es quedar DENTRO del recuadro de guiones, y de eso se encarga
          el marco, que le hace un mordisco y pasa por fuera.
          Ver MarcoRecortado. */}
      {/* EL SALUDO, GUARDADO DE MOMENTO. No se borra porque va a volver, pero
          todavía no sabemos dónde: aquí arriba se comía la entrada de la
          carta. Para devolverlo, poner SE_VE_EL_SALUDO en `true`. */}
      {SE_VE_EL_SALUDO && hora !== null && (
        <h2 className="sobremi-titulo">
          <DropcapTitle es={saludo(hora).es} en={saludo(hora).en} />
        </h2>
      )}

      <div className="sobremi-texto">
        {/* El marco de guiones, que rodea EL TEXTO y nunca la foto: le hace
            un mordisco por donde ella está. Ver MarcoRecortado. */}
        <MarcoRecortado hueco={foto} />

      {/* Toda la foto para y arranca la rueda. El botón de la esquina sigue
            estando —es lo que se ve y lo que responde al teclado—, pero el blanco
            de pulsación es la imagen entera, que es lo que la mano espera cuando
            hay algo moviéndose delante. */}
        <div className="sobremi-foto" ref={foto} onClick={() => setPausado(p => !p)}>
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

        {/* LA ENTRADA. Es lo único que va sin rótulo: la presentación no
            necesita que nadie la anuncie, y poniéndole uno la carta empezaba
            con dos títulos seguidos. */}
        <p className="sobremi-entrada">
          <LangText
            es="Hola, soy **Sergio**."
            en="Hi, I'm **Sergio**."
          />
        </p>
        <p className="sobremi-lema">
          <LangText
            es="Diseñador gráfico formado en la ESD Madrid, curioso por defecto y con facilidad para liarme a probar cosas nuevas."
            en="Graphic designer trained at ESD Madrid, curious by default and quick to get caught up trying something new."
          />
        </p>

        {/* Y A PARTIR DE AQUÍ, BLOQUES IGUALES: rótulo y párrafo, siempre en
            el mismo orden y con el mismo aire entre uno y otro. El rótulo
            lleva la capitular de los títulos del sitio —ver DropcapTitle—,
            así que marca el salto sin necesidad de rayas ni de numeritos, y
            la lectura avanza a zancadas del mismo tamaño en vez de ser un
            muro de párrafos.
            Son `h3` y no `h2`: el `h2` de este apartado es el rótulo del
            panel, y estos cuelgan de él. */}
        <section className="sobremi-bloque">
          <h3 className="sobremi-rotulo">
            <DropcapTitle
              es="Todo empezó distrayéndome en clase"
              en="It all started by getting distracted in class"
            />
          </h3>
          <p>
            <LangText
              es="Mientras me explicaban el origen de la vida o el verbo «to be», yo iba por otro lado. Me preguntaba quién habría diseñado la portada de aquel workbook, quién habría elegido esa tipografía tan fea del cartel de la sala de profesores o por qué el cartón de leche del desayuno tenía ese logo y no otro. Años después descubrí que todo eso tenía un nombre, **diseño gráfico**."
              en="While class was busy explaining the origin of life or the verb “to be”, my head was somewhere else. I wondered who had designed the cover of that workbook, who had picked the ugly typeface on the staff-room notice, or why the breakfast milk carton carried that logo and not another. Years later I found out that all of it had a name, **graphic design**."
            />
          </p>
        </section>

        <section className="sobremi-bloque">
          <h3 className="sobremi-rotulo">
            <DropcapTitle
              es="De los favores a la profesión"
              en="From favours to a profession"
            />
          </h3>
          <p>
            <LangText
              es="Lo que empezó como un entretenimiento y algún favor a amigos y familiares terminó siendo mi trabajo. Desde **2019** he hecho proyectos como freelance, y durante dos años he creado contenido para grandes empresas, donde he aprendido a moverme entre motion, edición, diseño digital y de producto sin perder de vista que todo se entienda bien."
              en="What started as a pastime and the odd favour for friends and family ended up being my job. Since **2019** I have worked on freelance projects, and for two years I made content for large companies, where I learned to move between motion, editing, digital and product design without ever losing sight of making things easy to understand."
            />
          </p>
        </section>

        <section className="sobremi-bloque">
          <h3 className="sobremi-rotulo">
            <DropcapTitle
              es="Lo que de verdad me engancha"
              en="What really hooks me"
            />
          </h3>
          <p>
            <LangText
              es="**Experimentar.** Trastear con técnicas y herramientas nuevas, dar movimiento a lo que estaba quieto y perderme mezclando colores hasta que algo hace clic. Si puedo ir un poco más allá y conseguir un resultado inesperado, mejor."
              en="**Experimenting.** Tinkering with new techniques and tools, setting still things moving and getting lost mixing colours until something clicks. If I can push a bit further and land somewhere unexpected, all the better."
            />
          </p>
        </section>

        <section className="sobremi-bloque">
          <h3 className="sobremi-rotulo">
            <DropcapTitle es="Siempre aprendiendo" en="Always learning" />
          </h3>
          <p>
            <LangText
              es="Este oficio no para de reinventarse y eso es parte de la gracia. Sumo la **IA** como una herramienta más de la caja. Me ayuda a ir más rápido, pero quien decide hacia dónde va cada proyecto sigo siendo yo."
              en="This craft keeps reinventing itself and that is part of the fun. I count **AI** as one more tool in the box. It helps me move faster, but I am still the one deciding where each project goes."
            />
          </p>
        </section>

        {/* El cierre es la única parte de la carta que PIDE algo, así que la
            petición es un enlace y no una indicación de dónde mirar. Antes
            decía «el botón de Contacto de arriba», que era verdad cuando esto
            vivía dentro de la home y dejó de serlo al sacarlo a su página. */}
        <section className="sobremi-bloque">
          <h3 className="sobremi-rotulo">
            <DropcapTitle es="¿Hablamos?" en="Shall we talk?" />
          </h3>
          <p>
            <LangText
              es="Si después de leer esto piensas que encajamos, "
              en="If after reading this you think we would get on, "
            />
            <Link className="sobremi-cierre" href="/?panel=contacto">
              <LangText es="¡contacta conmigo!" en="get in touch!" />
            </Link>
          </p>
        </section>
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
