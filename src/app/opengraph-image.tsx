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
          justifyContent: "space-between",
          background: PAPEL,
          color: TINTA,
          padding: "72px 80px",
          // El tipo de letra no se puede traer de la hoja de estilos, así que se
          // pide la familia por nombre y el que dibuja esto elige. Da igual: lo
          // que lleva la identidad aquí es el logo y el papel, no la letra.
          fontFamily: "Helvetica, Arial, sans-serif",
        }}
      >
        {/* Arriba, el logo solo. Grande, porque en el móvil esta tarjeta se ve
            del tamaño de un sello y es lo único que se reconoce de un vistazo. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logoSrc} alt="" width={132} height={132} />

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 76, fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1.05 }}>
            Sergio Martín Barahona
          </div>
          <div style={{ fontSize: 34, color: APAGADO, letterSpacing: "0.01em" }}>
            Diseñador gráfico
          </div>
        </div>

        {/* Abajo, el filete y las categorías: es lo que dice de qué va el sitio
            sin tener que abrirlo. */}
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <div style={{ width: "100%", height: 1, background: "#d9d4c5" }} />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontSize: 25, color: APAGADO, letterSpacing: "0.02em" }}>
              Branding · Motion · UI/UX · 3D · Editorial · Fotografía
            </div>
            <div style={{ fontSize: 25, color: APAGADO, letterSpacing: "0.08em", textTransform: "uppercase" }}>
              Sharkastic
            </div>
          </div>
        </div>
      </div>
    ),
    size
  );
}
