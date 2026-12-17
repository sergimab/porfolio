import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";

// LA TARJETA DEL ENLACE: lo que se ve al pegar la dirección en WhatsApp,
// LinkedIn, Twitter o Slack.
//
// Se dibuja aquí en vez de guardar un PNG hecho a mano, y por una razón
// práctica: un archivo suelto se queda viejo. Escrito como código, el día que
// cambie el nombre, el lema o el color del papel, cambia con ellos.
//
// Las medidas son las que piden las redes: 1200 × 630. Por debajo de eso
// algunas la recortan y otras la descartan y enseñan el enlace pelado.
//
// PERO HAY UNA TRAMPA, y es la razón de que esto esté centrado y no alineado a
// la izquierda, que se vería mejor: WhatsApp no enseña la tarjeta entera. La
// recorta en CUADRADO tirando del centro, así que de 1200 de ancho solo se ven
// los 630 del medio. Con el logo arriba a la izquierda y el nombre pegado al
// borde, lo que llegaba era «o Martín Barahona» y ningún logo.
//
// Por eso todo va centrado y dentro de una franja estrecha —LA ZONA SEGURA—,
// la que sobrevive al recorte. En las redes que sí enseñan la tarjeta entera se
// ve igual de bien, solo que con más aire a los lados.
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Sergio Martín Barahona, diseñador gráfico";

// Los colores del sitio, escritos aquí porque esto se dibuja fuera del
// navegador: aquí no hay hoja de estilos ni variables de CSS que valgan.
const PAPEL = "#F2EEE2";
const TINTA = "#1C1A16";

// LAS PROPORCIONES VIENEN DEL ORIGINAL DE FIGMA, que mide 600 de ancho: la
// pastilla 527, la firma 444,75 × 172, y 24,7 de aire entre las dos. Aquí la
// pastilla se lleva a 560 y todo lo demás se multiplica por lo mismo, así que
// la composición es la de la mesa de trabajo, solo que mayor.
//
// 560 y no 630, que es lo que mide el recorte cuadrado: pegada a los bordes del
// recorte la pastilla se vería ahogada. Con 560 quedan 35 de aire a cada lado
// dentro del cuadrado, que es el mismo aire que tenía en la mesa de trabajo.
const ESCALA = 560 / 527;
const FIRMA_ANCHO = Math.round(444.75 * ESCALA);
const FIRMA_ALTO = Math.round(172 * ESCALA);

/** LA LETRA DEL SITIO, LEÍDA DEL DISCO.
 *
 *  Esto se dibuja fuera del navegador, donde no hay hoja de estilos ni letras
 *  instaladas: si no se le da una, el dibujante pone la que lleva de serie y la
 *  negrita se queda en nada —se pedía 700 y salía un texto normal—.
 *
 *  Así que van las dos de Geist, la misma del sitio, en TTF y no en woff2
 *  porque el dibujante no entiende de woff2. Se quedan en public/fonts junto a
 *  las demás, con su licencia al lado. */
function letras() {
  const leer = (nombre: string) => readFileSync(join(process.cwd(), "public/fonts", nombre));
  return [
    { name: "Geist", data: leer("Geist-Regular.ttf"), weight: 400 as const, style: "normal" as const },
    { name: "Geist", data: leer("Geist-Bold.ttf"), weight: 700 as const, style: "normal" as const },
  ];
}

/** LA FIRMA, PASADA A PNG ANTES DE ENTRAR EN LA TARJETA.
 *
 *  El original es un SVG —el nombre con el símbolo, tal cual salió de Figma—,
 *  y quien dibuja estas tarjetas no entiende de SVG: puesto tal cual sale un
 *  hueco donde tenía que estar la firma. Así que se convierte al vuelo, igual
 *  que se hace con las portadas de los proyectos.
 *
 *  Al doble del tamaño al que se ve, que esto lo mira gente con pantallas que
 *  pintan dos puntos por píxel.
 *
 *  Ojo con una cosa: el perfilado que separa la «Sergio» manuscrita del
 *  «MARTÍN BARAHONA» de abajo va pintado del color del papel, no transparente.
 *  La firma solo vale sobre papel. Sobre un fondo oscuro se vería el contorno
 *  claro flotando alrededor de las letras. */
async function firmaEnPng() {
  const svg = readFileSync(join(process.cwd(), "public/marca/firma.svg"));
  const { default: sharp } = await import("sharp");
  const png = await sharp(svg, { density: 400 })
    .resize(FIRMA_ANCHO * 2)
    .png()
    .toBuffer();
  return `data:image/png;base64,${png.toString("base64")}`;
}

export default async function Portada() {
  const firma = await firmaEnPng();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: PAPEL,
          color: TINTA,
          padding: "60px",
          fontFamily: "Geist",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={firma} alt="" width={FIRMA_ANCHO} height={FIRMA_ALTO} />

        {/* La pastilla: el mismo recuadro de la mesa de trabajo, con el oficio
            arriba y las disciplinas debajo. Ocupa justo la zona segura. */}
        <div
          style={{
            marginTop: Math.round(24.7 * ESCALA),
            width: Math.round(527 * ESCALA),
            height: Math.round(94.5 * ESCALA),
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            border: `1px solid ${TINTA}`,
            borderRadius: Math.round(14.5 * ESCALA),
          }}
        >
          <div style={{ fontSize: Math.round(22.4 * ESCALA), fontWeight: 700, letterSpacing: "-0.01em" }}>
            Diseñador gráfico
          </div>
          <div style={{ marginTop: Math.round(11 * ESCALA), fontSize: Math.round(15.4 * ESCALA), letterSpacing: "0.01em" }}>
            Branding, Motion, UI/UX, 3D, Editorial, Fotografía
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: letras() }
  );
}
