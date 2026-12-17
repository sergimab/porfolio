import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { CATEGORIAS, buscarPorRuta, todasLasRutas } from "@/components/shared/proyectos";

// LA TARJETA DE CADA PROYECTO: la imagen que se ve al pegar el enlace de un
// proyecto en WhatsApp, LinkedIn, Twitter o Slack.
//
// Es hermana de la de la portada —mismo papel, misma tinta, mismo centrado— y
// está escrita por la misma razón: un PNG hecho a mano por cada proyecto serían
// veintiún archivos que envejecen por su cuenta. Escrita como código, el día
// que cambie una portada o un título, cambia con ellos.
//
// Y HEREDA LA TRAMPA DE WHATSAPP, que es lo que manda en la composición:
// WhatsApp no enseña la tarjeta entera, la recorta en CUADRADO tirando del
// centro, así que de los 1200 de ancho solo se ven los 630 del medio. Por eso
// todo va centrado y dentro de esa franja. Ver también app/opengraph-image.tsx,
// donde está contado largo.
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const PAPEL = "#F2EEE2";
const TINTA = "#1C1A16";
const APAGADO = "#6d6962";
const VELO = "#d9d4c5";

// Las direcciones se dejan hechas al compilar, igual que las páginas: la lista
// de proyectos es conocida y no hace falta dibujar ninguna tarjeta en caliente.
export function generateStaticParams() {
  return todasLasRutas();
}

export async function generateImageMetadata({
  params,
}: {
  params: Promise<{ categoria: string; slug: string }>;
}) {
  const { categoria, slug } = await params;
  const proyecto = buscarPorRuta(categoria, slug);
  return [
    {
      id: "tarjeta",
      size,
      contentType,
      alt: proyecto ? `${proyecto.title}, de Sergio Martín Barahona` : "Sergio Martín Barahona",
    },
  ];
}

// La letra del sitio, leída del disco: aquí no hay hoja de estilos, y sin
// dársela el dibujante pone la que lleva de serie y la negrita se queda en
// nada. En TTF y no en woff2, que de woff2 no entiende. Ver la hermana en
// app/opengraph-image.tsx.
const LETRA = "Geist";

function letras() {
  const leer = (nombre: string) => readFileSync(join(process.cwd(), "public/fonts", nombre));
  return [
    { name: "Geist", data: leer("Geist-Regular.ttf"), weight: 400 as const, style: "normal" as const },
    { name: "Geist", data: leer("Geist-Bold.ttf"), weight: 700 as const, style: "normal" as const },
  ];
}

// LA FIRMA AL PIE, la misma que preside la tarjeta de la portada, aquí en
// pequeño y firmando el proyecto. Las proporciones son las del original de
// Figma: 444,75 × 172.
const FIRMA_ANCHO = 200;
const FIRMA_ALTO = Math.round((230 * 172) / 444.75);

/** La firma pasada a PNG, por lo mismo que las portadas: el dibujante no
 *  entiende de SVG. Al doble del tamaño al que se ve. */
async function firmaEnPng() {
  const svg = readFileSync(join(process.cwd(), "public/marca/firma.svg"));
  const { default: sharp } = await import("sharp");
  const png = await sharp(svg, { density: 400 }).resize(FIRMA_ANCHO * 2).png().toBuffer();
  return `data:image/png;base64,${png.toString("base64")}`;
}

/** LA PORTADA DEL PROYECTO, LEÍDA DEL DISCO Y PASADA A PNG.
 *
 *  Dos cosas que no se pueden saltar. Una: esto se dibuja en el servidor, donde
 *  no hay a quién pedirle una imagen por su dirección, así que el archivo se lee
 *  y se empotra en la propia tarjeta. Y dos: quien dibuja esto no entiende de
 *  webp —ni de svg—, y las veintiuna portadas del sitio son justo eso. Puestas
 *  tal cual salía un recuadro vacío donde tenía que estar la pieza.
 *
 *  Así que se convierten al vuelo. Pasa una sola vez, al compilar: las tarjetas
 *  se dejan hechas y nadie vuelve a convertir nada al visitar la página.
 *
 *  A 500 de lado, más del doble de los 230 a los que se ve: la tarjeta la
 *  mira gente con pantallas que pintan dos puntos por píxel.
 *
 *  Y si algo falla —un proyecto sin portada, un archivo que no está— se
 *  devuelve nada y la tarjeta se compone con el logo, que sigue diciendo lo que
 *  tiene que decir. Una tarjeta sin miniatura es mejor que un despliegue roto. */
async function empotrar(ruta?: string): Promise<string | null> {
  if (!ruta) return null;
  try {
    const datos = readFileSync(join(process.cwd(), "public", decodeURIComponent(ruta)));
    const { default: sharp } = await import("sharp");
    const png = await sharp(datos, { density: 400 })
      .resize(500, 500, { fit: "cover", position: "centre" })
      .png()
      .toBuffer();
    return `data:image/png;base64,${png.toString("base64")}`;
  } catch {
    return null;
  }
}

export default async function TarjetaProyecto({
  params,
}: {
  params: Promise<{ categoria: string; slug: string }>;
}) {
  const { categoria: cat, slug } = await params;
  const proyecto = buscarPorRuta(cat, slug);
  const categoria = CATEGORIAS.find((c) => c.id === cat);
  const portada = await empotrar(proyecto?.cover);
  const firma = await firmaEnPng();
  const logo = readFileSync(join(process.cwd(), "public/marca/logo.svg"));
  const logoSrc = `data:image/svg+xml;base64,${logo.toString("base64")}`;

  // El título largo pide un cuerpo menor. «Sistema de ilustraciones» a 64 se
  // parte en tres líneas y empuja la portada fuera de la tarjeta.
  const titulo = proyecto?.title ?? "Proyecto";
  const cuerpo = titulo.length > 22 ? 46 : titulo.length > 15 ? 54 : 64;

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
          padding: "48px 60px",
          fontFamily: LETRA,
        }}
      >
        {/* La zona segura: 600 de ancho, lo que sobrevive al recorte cuadrado. */}
        <div
          style={{
            width: 600,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
          }}
        >
          {portada ? (
            // La portada en un cuadrado y recortada por el centro, no estirada:
            // unas miden 1000 × 800 y otras 230 × 230, y encajarlas a la fuerza
            // en la misma caja deformaría media mitad de ellas.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={portada}
              alt=""
              width={230}
              height={230}
              style={{
                objectFit: "cover",
                borderRadius: 16,
                border: `1px solid ${VELO}`,
              }}
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logoSrc} alt="" width={120} height={120} />
          )}

          {categoria && (
            <div
              style={{
                marginTop: 26,
                fontSize: 21,
                color: APAGADO,
                // El espaciado de las versalitas se cae en los rótulos cortos:
                // «3D» con 0.14em se lee «3 D», como si fueran dos cosas.
                letterSpacing: categoria.label.length > 3 ? "0.14em" : "0.04em",
                textTransform: "uppercase",
              }}
            >
              {categoria.label}
            </div>
          )}

          <div
            style={{
              marginTop: 14,
              fontSize: cuerpo,
              fontWeight: 700,
              letterSpacing: "-0.02em",
              lineHeight: 1.1,
            }}
          >
            {titulo}
          </div>

          <div style={{ width: 150, height: 1, background: VELO, marginTop: 24 }} />

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={firma} alt="" width={FIRMA_ANCHO} height={FIRMA_ALTO} style={{ marginTop: 18 }} />
        </div>
      </div>
    ),
    { ...size, fonts: letras() },
  );
}
