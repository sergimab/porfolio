import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SkillDropClient from "@/components/home/SkillDropClient";
import Entrada from "@/components/home/Entrada";
import "@/app/page.css";

/* LA PORTADA, UNA SOLA VEZ.
   Los apartados que viven dentro de ella —«Sobre mí», el currículum y el
   contacto— tienen ahora dirección propia (/sobre-mi, /cv, /contacto) para que
   se puedan enlazar, guardar y compartir. No son páginas distintas: son esta
   misma, abierta por otro sitio. Por eso lo que se dibuja vive aquí y las
   cuatro rutas la llaman con el panel que les toca, en vez de copiarla. */
export default function PaginaHome({
  panelInicial,
  entrada,
}: {
  panelInicial?: string;
  /* LA ENTRADA SOLO EN LA PORTADA DE VERDAD. Esta misma página se abre también
     por /sobre-mi, /cv y /contacto, y ahí quien llega viene a ver algo
     concreto: hacerle esperar dos segundos a que se escriba un nombre sería
     ponerle una puerta delante de lo que ha venido a buscar. */
  entrada?: boolean;
}) {
  return (
    <div
      /* El estado de la entrada viaja en el HTML del servidor para que lo
         escondido ya esté escondido en el primer pintado. Ver Entrada.css.

         Aquí se escribe `si` siempre, sin preguntar nada: el servidor no sabe
         si ya has estado aquí en esta sesión. Esa mitad la pone el navegador
         marcando el <html>, y las reglas piden las dos cosas. Así el servidor
         y el navegador dibujan lo mismo y no hay desajuste que silenciar. */
      data-apertura={entrada ? "si" : undefined}
      style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}
    >
      {/* UNA VEZ POR SESIÓN. La entrada está bien la primera vez; a la tercera
          es una puerta que hay que esperar para entrar en tu propia casa.

          Quien decide eso ya no vive aquí. Antes era un <script> suelto en
          este mismo sitio, y funcionaba al abrir la web de cero, pero un
          guion escrito dentro de un componente no se ejecuta cuando quien
          dibuja la página es el navegador: llegando a la portada desde otra
          página del sitio no corría, y la entrada se volvía a presentar.
          Ahora lo lee el layout antes de pintar y lo apunta Entrada.tsx. */}
      {/* SIN JAVASCRIPT NO HAY QUIEN LA QUITE, así que la portada se quedaría
          escondida para siempre. Esto la devuelve entera. */}
      {entrada && (
        <noscript>
          <style>{`
            .entrada-capa { display: none }
            [data-apertura] .header-barra,
            [data-apertura] .box-skills,
            [data-apertura] .box-soon,
            [data-apertura] .skill-panels,
            [data-apertura] .tagline-wrap { transform: none; opacity: 1 }
            [data-apertura] .sm-nombre { opacity: .16 }
          `}</style>
        </noscript>
      )}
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
      {/* LA ÚLTIMA DE LA CASA, y no por capricho: la capa va fija y se pinta
          por encima de todo igual, pero los efectos de React se ejecutan en
          orden de árbol. Puesta antes que la cabecera, el aviso de «ya está»
          saldría antes de que la cabecera estuviera escuchándolo. */}
      {entrada && <Entrada />}
    </div>
  );
}
