"use client";

import { useRouter } from "next/navigation";
import { useLang } from "@/components/shared/useLang";
import MenuFlotante from "@/components/home/MenuFlotante";
import { caminoDePanel } from "@/lib/rutas-panel";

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
// portada ya sabe leer las dos cosas de la dirección —su ruta propia y
// `?cat=`—, que es lo que hace que no haya que escribir nada nuevo al otro
// lado.
//
// Sustituye al botón suelto de volver arriba: esa flecha sigue estando, pero
// ahora dentro del menú, que es donde está el resto de la navegación.
// AQUÍ ESTÁ PUESTO DESDE EL PRINCIPIO, y en la portada no. No es un descuido:
// en la portada la navegación de verdad está arriba —las tres casillas y el
// montón de cápsulas—, y el menú es su relevo, así que aparece justo cuando
// aquella se pierde de vista. En una página de proyecto no hay nada de eso:
// se entra desde fuera, no hay ninguna otra salida a la vista y esperar a que
// se baje un tramo era esconder la única que hay.
export default function MenuSitio() {
  const lang = useLang();
  const router = useRouter();

  return (
    <MenuFlotante
      ver
      lang={lang}
      // Nada marcado: ninguno de los destinos es esta página.
      activo=""
      onCategoria={id => router.push(`/?cat=${id}`)}
      onPanel={id => router.push(caminoDePanel(id))}
    />
  );
}
