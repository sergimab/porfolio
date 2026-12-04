import { notFound, redirect } from "next/navigation";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import BackCapsule from "@/components/shared/BackCapsule";
import MenuSitio from "@/components/layout/MenuSitio";
import { buscarPorRuta, todasLasRutas } from "@/components/shared/proyectos";
import "../../page.css";
import "@/components/home/SkillDrop.css";

// Páginas de proyecto. El contenido de cada una vive en su propia carpeta
// dentro de src/components/proyectos/<proyecto>/; aquí solo se decide cuál
// pintar según la dirección (/3d/elysium → Elysium).
import InfografiasLanding from "@/components/proyectos/iberdrola/InfografiasLanding";
import IlustracionesLanding from "@/components/proyectos/iberdrola/IlustracionesLanding";
import NewslettersLanding from "@/components/proyectos/iberdrola/NewslettersLanding";
import IconografiaLanding from "@/components/proyectos/iberdrola/IconografiaLanding";
import ElysiumLanding from "@/components/proyectos/elysium/ElysiumLanding";
import DiscoElysiumLanding from "@/components/proyectos/disco-elysium/DiscoElysiumLanding";
import EspacioVacioLanding from "@/components/proyectos/espacio-vacio/EspacioVacioLanding";
import AppEspacioVacioLanding from "@/components/proyectos/app-espacio-vacio/AppLanding";
import YelmoLanding from "@/components/proyectos/yelmo/YelmoLanding";
import MotionLanding from "@/components/proyectos/yelmo-motion/MotionLanding";
// «El Arte del Miedo»: un mismo proyecto en tres categorías. Las tres páginas
// comparten componente; lo único que cambia es la disciplina que se le pasa.
import ArteMiedoBranding from "@/components/proyectos/arte-del-miedo/BrandingLanding";
import ArteMiedoMotion from "@/components/proyectos/arte-del-miedo/MotionLanding";
import ArteMiedoUiux from "@/components/proyectos/arte-del-miedo/UiuxLanding";
import SalaEquisLanding from "@/components/proyectos/sala-equis/SalaEquisLanding";
import SistemaLanding from "@/components/proyectos/sistema/SistemaLanding";
import GaleriaTokioLanding from "@/components/proyectos/orquesta-tokio/GaleriaLanding";
import AficheTokioLanding from "@/components/proyectos/orquesta-tokio/AficheLanding";
import MareasLanding from "@/components/proyectos/mareas/MareasLanding";
import SpotifyWrappedLanding from "@/components/proyectos/spotify-wrapped/SpotifyWrappedLanding";

const LANDINGS: Record<string, React.ComponentType> = {
  m1: MotionLanding,
  m3: SpotifyWrappedLanding,
  i1: InfografiasLanding,
  i3: NewslettersLanding,
  i4: IconografiaLanding,
  i5: IlustracionesLanding,
  u2: AppEspacioVacioLanding,
  d1: ElysiumLanding,
  d2: MareasLanding,
  e1: DiscoElysiumLanding,
  b1: EspacioVacioLanding,
  b2: YelmoLanding,
  b3: ArteMiedoBranding,
  m2: ArteMiedoMotion,
  u3: ArteMiedoUiux,
  f1: AficheTokioLanding,
  f2: GaleriaTokioLanding,
  u4: SistemaLanding,
  b4: SalaEquisLanding,
};

// LA DIRECCIÓN DE UN PROYECTO: /categoria/nombre.
//
// Antes era /proyecto/u2, con la clave interna a la vista. Eso no le dice nada
// a quien lee el enlace ni a un buscador, y es justo lo que se pega en un
// currículum. Ahora es /uiux/espacio-vacio.
//
// Esta ruta vive en la raíz, así que atrapa cualquier dirección de dos tramos.
// Las carpetas con nombre propio —/elysium/web, /api— mandan sobre ella, que es
// como Next resuelve el empate; y lo que no sea un proyecto de verdad se va a
// un 404 por `notFound`, en vez de pintar una página vacía.
//
// La web de Elysium es la excepción: no tiene página de proyecto sino su propio
// prototipo, así que /uiux/web-de-elysium lleva allí.
const PROTOTIPOS: Record<string, string> = {
  "uiux/web-de-elysium": "/elysium/web",
};

// Las direcciones se generan por adelantado, que antes no pasaba: /proyecto/[id]
// se resolvía en cada visita porque el id podía ser cualquier cosa. Ahora la
// lista es conocida y se pueden dejar hechas al compilar.
export function generateStaticParams() {
  return todasLasRutas();
}

export default async function PaginaProyecto({
  params,
}: {
  params: Promise<{ categoria: string; slug: string }>;
}) {
  const { categoria, slug } = await params;

  const prototipo = PROTOTIPOS[`${categoria}/${slug}`];
  if (prototipo) redirect(prototipo);

  const proyecto = buscarPorRuta(categoria, slug);
  if (!proyecto) notFound();

  const Landing = LANDINGS[proyecto.id];

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <Header />

      {Landing ? (
        <Landing />
      ) : (
        <main className="project-soon">
          <BackCapsule category={categoria} />
          <span className="project-soon-note">Próximamente</span>
          <h1 className="project-soon-title">{proyecto.title}</h1>
          <p className="project-soon-note">
            Esta página está en construcción. Aquí se mostrará el proyecto completo.
          </p>
        </main>
      )}

      <div className="header-wrap">
        <Footer />
      </div>

      <MenuSitio />
    </div>
  );
}
