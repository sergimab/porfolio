import { NextResponse } from "next/server";
import { Resend } from "resend";

// Lo más largo que se acepta de cada campo. Sin esto, cualquiera puede
// mandar megas de texto por el formulario y cada envío se convierte en un
// correo enorme a mi bandeja y en cuota gastada de Resend. Son medidas
// generosas para un mensaje de verdad.
const LIMITES = { name: 120, email: 160, message: 5000 };

// FRENO DE ENVÍOS. Un formulario abierto al mundo sin freno es una invitación
// a que un script lo dispare mil veces. Se guardan las marcas de tiempo de
// cada IP en memoria: no es infalible —cada instancia del servidor lleva su
// propia cuenta— pero corta en seco el caso que de verdad pasa, que es el
// mismo origen disparando seguido.
const VENTANA_MS = 60 * 60 * 1000;
const MAX_POR_VENTANA = 5;
const envios = new Map<string, number[]>();

function demasiados(ip: string) {
  const ahora = Date.now();
  const previos = (envios.get(ip) ?? []).filter(t => ahora - t < VENTANA_MS);
  if (previos.length >= MAX_POR_VENTANA) {
    envios.set(ip, previos);
    return true;
  }
  previos.push(ahora);
  envios.set(ip, previos);
  // La tabla no puede crecer sin fin: se barren las IPs que ya no cuentan.
  if (envios.size > 500) {
    for (const [k, v] of envios) {
      if (v.every(t => ahora - t >= VENTANA_MS)) envios.delete(k);
    }
  }
  return false;
}

export async function POST(req: Request) {
  // Un cuerpo que no sea JSON hace saltar esto, y sin recogerlo la ruta
  // respondía con un 500 pelado por un error del propio servidor.
  let cuerpo: unknown;
  try {
    cuerpo = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const { name, email, message } = (cuerpo ?? {}) as Record<string, unknown>;

  if (
    typeof name !== "string" || !name.trim() || name.length > LIMITES.name ||
    typeof email !== "string" || email.length > LIMITES.email ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    typeof message !== "string" || !message.trim() || message.length > LIMITES.message
  ) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  // El freno se cuenta aquí y no antes: así lo que gasta cupo son los
  // mensajes que de verdad saldrían, y quien se equivoca escribiendo el
  // correo tres veces no se queda fuera por ello.
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
    req.headers.get("x-real-ip") ||
    "desconocida";
  if (demasiados(ip)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const resend = new Resend(process.env.RESEND_API_KEY);
  const to = process.env.CONTACT_EMAIL_TO;
  if (!to) {
    return NextResponse.json({ error: "Server not configured" }, { status: 500 });
  }

  // EL REMITENTE SE CAMBIA SIN TOCAR EL CÓDIGO, y eso aquí no es comodidad:
  // es lo que evita quedarse sin formulario un rato.
  //
  // De salida va onboarding@resend.dev, el remitente de pruebas que Resend da
  // a todo el mundo. Funciona, pero con dos pegas: solo entrega a la dirección
  // de la propia cuenta de Resend, así que no vale para mandar a ningún otro
  // sitio; y un correo que llega desde un dominio que no es el tuyo tiene
  // muchas papeletas de acabar en spam, que es justo donde no quieres que
  // caiga una oferta de trabajo.
  //
  // Lo bueno es mandar desde el dominio propio, pero para eso hay que
  // verificarlo en Resend antes, y si se escribe la dirección nueva aquí y se
  // despliega antes de tener la verificación, Resend rechaza todos los envíos
  // y el formulario se cae hasta que el DNS propague. Puesto en una variable,
  // el cambio es una línea en Vercel el día que la verificación esté hecha, y
  // se deshace igual de rápido si algo sale torcido.
  const from = process.env.CONTACT_EMAIL_FROM || "Portfolio <onboarding@resend.dev>";

  const escape = (s: string) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  // El asunto es una cabecera de correo y los saltos de línea ahí separan unas
  // cabeceras de otras: se quitan antes de meter el nombre dentro.
  const asunto = `Nuevo mensaje de ${name.replace(/[\r\n]+/g, " ").trim()} — portfolio`;

  try {
    const { error } = await resend.emails.send({
      from,
      to,
      replyTo: email,
      subject: asunto,
      html: `
        <p><strong>Nombre:</strong> ${escape(name)}</p>
        <p><strong>Email:</strong> ${escape(email)}</p>
        <p><strong>Mensaje:</strong></p>
        <p>${escape(message).replace(/\n/g, "<br/>")}</p>
      `,
    });
    if (error) {
      console.error("Resend error:", error);
      // El mensaje de Resend puede contar de más sobre la cuenta y la
      // configuración: se apunta en el servidor y fuera va uno genérico.
      return NextResponse.json({ error: "Failed to send" }, { status: 502 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Contact route error:", err);
    return NextResponse.json({ error: "Failed to send" }, { status: 502 });
  }
}
