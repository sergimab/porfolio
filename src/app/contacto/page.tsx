import type { Metadata } from "next";
import PaginaHome from "@/components/home/PaginaHome";

/* El contacto, con dirección propia. */
export const metadata: Metadata = {
  title: "Contacto",
  description:
    "Escríbeme. Sergio Martín Barahona, diseñador gráfico.",
  alternates: { canonical: "/contacto" },
};

export default function PaginaContacto() {
  return <PaginaHome panelInicial="contacto" />;
}
