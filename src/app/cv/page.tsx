import type { Metadata } from "next";
import PaginaHome from "@/components/home/PaginaHome";

/* El currículum, con dirección propia: es lo que se pega en un correo o en una
   candidatura, así que tenía que poder enlazarse sin dar rodeos. */
export const metadata: Metadata = {
  title: "Currículum",
  description:
    "Currículum de Sergio Martín Barahona, diseñador gráfico. Formación, experiencia y herramientas.",
  alternates: { canonical: "/cv" },
};

export default function PaginaCv() {
  return <PaginaHome panelInicial="cv" />;
}
