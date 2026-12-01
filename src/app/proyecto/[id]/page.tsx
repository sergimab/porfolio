import { permanentRedirect } from "next/navigation";
import { rutaDeId } from "@/components/shared/proyectos";

// LAS DIRECCIONES VIEJAS, que siguen funcionando.
//
// Durante un tiempo cada proyecto vivió en /proyecto/<clave>: /proyecto/u2,
// /proyecto/d1. Ahora viven en /categoria/nombre, que se lee y se entiende.
//
// Esta página no pinta nada: traduce la clave vieja a la dirección nueva y
// manda allí. Y lo hace con redirección PERMANENTE a propósito, que es lo que
// le dice a un buscador que mueva el enlace en su índice en vez de guardar los
// dos. Cualquier dirección vieja que alguien tenga pegada en un correo, en un
// currículum o en un mensaje sigue llegando a su sitio.
//
// Una clave que no existe se va al 404 de la ruta nueva, igual que antes.
export default async function ProyectoViejo({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  permanentRedirect(rutaDeId(id) ?? "/");
}
