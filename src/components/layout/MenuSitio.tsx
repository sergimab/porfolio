"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useLang } from "@/components/shared/useLang";
import MenuFlotante from "@/components/home/MenuFlotante";

// EL MISMO MENÚ, PERO FUERA DE CASA.
//
// En la portada el menú no navega: abre paneles que están en esa misma
// pantalla y coloca cápsulas en el hueco. Por eso vivía solo allí. Pero el
// problema que resuelve —estar a mitad de una página larga y no tener a dónde
// ir sin subir hasta arriba— es todavía mayor en una página de proyecto, que
// es más larga y donde lo único que había era una flecha para volver arriba.
//
// Así que aquí está el mismo objeto con las manos cambiadas: donde la portada
// abre un panel, esto va a la portada y le pide ese panel; donde la portada
// coloca una cápsula, esto va a la portada con la categoría puesta. La
// portada ya sabe leer las dos cosas de la dirección —`?panel=` y `?cat=`—,
// que es lo que hace que no haya que escribir nada nuevo al otro lado.
//
// Sustituye al botón suelto de volver arriba: esa flecha sigue estando, pero
// ahora dentro del menú, que es donde está el resto de la navegación.
export default function MenuSitio({ umbral = 320 }: { umbral?: number }) {
  const lang = useLang();
  const router = useRouter();
  const [ver, setVer] = useState(false);

  // Aparece al bajar, igual que en la portada. Allí el aviso lo da el montón
  // de cápsulas al perderse de vista; aquí no hay cápsulas, así que lo da la
  // medida: pasado el primer tramo, la cabecera ya no está.
  useEffect(() => {
    const mirar = () => setVer(window.scrollY > umbral);
    mirar();
    window.addEventListener("scroll", mirar, { passive: true });
    return () => window.removeEventListener("scroll", mirar);
  }, [umbral]);

  return (
    <MenuFlotante
      ver={ver}
      lang={lang}
      // Nada marcado: ninguno de los destinos es esta página.
      activo=""
      onCategoria={id => router.push(`/?cat=${id}`)}
      onPanel={id => router.push(id === "home" ? "/" : `/?panel=${id}`)}
    />
  );
}
