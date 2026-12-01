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
const APAGADO = "#6d6962";

export default async function Portada() {
  // El logo, leído del disco y empotrado. No se puede pedir por su ruta: esto
  // se dibuja en el servidor, donde no hay un sitio desde el que pedirla.
  const logo = readFileSync(join(process.cwd(), "public/marca/sharkastic-logo.svg"));
  const logoSrc = `data:image/svg+xml;base64,${logo.toString("base64")}`;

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
          // El tipo de letra no se puede traer de la hoja de estilos, así que se
          // pide la familia por nombre y el que dibuja esto elige. Da igual: lo
          // que lleva la identidad aquí es el logo y el papel, no la letra.
          fontFamily: "Helvetica, Arial, sans-serif",
        }}
      >
        {/* La zona segura: 560 de ancho, que es lo que cabe en el recorte
            cuadrado de WhatsApp con un poco de margen. Nada se sale de aquí. */}
        <div
          style={{
            width: 560,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logoSrc} alt="" width={124} height={124} />

          {/* El nombre en dos líneas. De una sola no cabe en la zona segura sin
              bajarlo a un cuerpo al que ya no se le da importancia. */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              marginTop: 34,
              fontSize: 62,
              fontWeight: 700,
              letterSpacing: "-0.02em",
              lineHeight: 1.08,
            }}
          >
            <span>Sergio Martín</span>
            <span>Barahona</span>
          </div>

          <div style={{ marginTop: 16, fontSize: 30, color: APAGADO, letterSpacing: "0.01em" }}>
            Diseñador gráfico
          </div>

          <div style={{ width: 160, height: 1, background: "#d9d4c5", marginTop: 38 }} />

          <div style={{ marginTop: 24, fontSize: 20, color: APAGADO, letterSpacing: "0.02em" }}>
            Branding · Motion · UI/UX · 3D · Editorial · Fotografía
          </div>
        </div>
      </div>
    ),
    size
  );
}
