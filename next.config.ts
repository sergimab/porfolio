import type { NextConfig } from "next";

// LAS CABECERAS DE SEGURIDAD. Son las que el navegador respeta por su cuenta
// y no cuestan nada: no hay que cambiar ni una línea de la web para que
// sirvan. Van todas a todas las rutas.
//
// No hay Content-Security-Policy aquí a propósito: la web usa estilos en
// línea por todas partes y una política mal puesta deja la página en blanco
// sin avisar. Es lo siguiente que tocar, pero con tiempo y probándola.
const cabecerasSeguras = [
  // El navegador no adivina el tipo de un archivo: se cree lo que diga el
  // servidor. Así una imagen subida no puede acabar ejecutándose como script.
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Nadie mete la web dentro de un marco suyo para engañar a quien pincha.
  // Los prototipos sí van en marcos, pero son del propio sitio.
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
  // Al salir hacia otra web se manda el dominio, no la dirección entera.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Cámara, micrófono y ubicación: nada de esto hace falta aquí, así que se
  // deniegan de entrada.
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
  // Un año de HTTPS obligatorio una vez que se ha entrado una vez.
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
];

const nextConfig: NextConfig = {
  async headers() {
    return [{ source: "/:path*", headers: cabecerasSeguras }];
  },
};

export default nextConfig;
