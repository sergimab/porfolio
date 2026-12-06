import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SkillDropClient from "@/components/home/SkillDropClient";
import "@/app/page.css";

/* LA PORTADA, UNA SOLA VEZ.
   Los apartados que viven dentro de ella —«Sobre mí», el currículum y el
   contacto— tienen ahora dirección propia (/sobre-mi, /cv, /contacto) para que
   se puedan enlazar, guardar y compartir. No son páginas distintas: son esta
   misma, abierta por otro sitio. Por eso lo que se dibuja vive aquí y las
   cuatro rutas la llaman con el panel que les toca, en vez de copiarla. */
export default function PaginaHome({ panelInicial }: { panelInicial?: string }) {
  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <Header />
      {/* El aire de arriba va en la hoja de estilos y no aquí: escrito en el
          atributo gana a cualquier regla, y la entrada de la home necesita
          poder abrirle un hueco de una pantalla. Ver page.css. */}
      <main className="main-content" style={{ paddingBottom: "48px", flex: 1 }}>
        {/* El título de la página, solo para quien la escucha. A la vista no
            hace falta —el saludo de la cabecera y las cápsulas ya dicen dónde
            estás—, pero sin él esta página no tenía encabezado de primer nivel:
            quien la abre con un lector de pantalla y pide «el título» no
            encontraba nada, y los buscadores tampoco. */}
        <h1 className="sr-only">Sergio Martín Barahona · Diseñador gráfico</h1>
        <SkillDropClient panelInicial={panelInicial} />
        {/* El lema, DENTRO del main: colgado fuera se quedaba en tierra de nadie
            —ni contenido principal ni pie— y quien navega por regiones con el
            lector de pantalla no llegaba a él por ningún lado. */}
        <div style={{ display: "flex", justifyContent: "center", padding: "24px 24px 0" }}>
        <div className="tagline-wrap" style={{ maxWidth: "240px", width: "100%" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {/* Con alt, y no vacío: el archivo es TEXTO dibujado, así que vaciarle
              el alt lo borra para quien no ve la imagen. */}
          <img src="/marca/tagline-text.svg" alt="Diving into the digital art ocean" className="tagline-img" style={{ width: "100%", height: "auto" }} />
          </div>
        </div>
      </main>
      <div className="header-wrap">
        <Footer />
      </div>
    </div>
  );
}
