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
         escondido ya esté escondido en el primer pintado. Ver Entrada.css. */
      data-apertura={entrada ? "si" : undefined}
      /* AQUÍ LA DIFERENCIA ES A PROPÓSITO. El guion de abajo cambia este mismo
         atributo antes de que React llegue, porque si no la entrada
         parpadearía. React se monta, ve que el atributo no es el que él
         escribió y avisa de que el servidor y el navegador no coinciden. Pues
         claro que no coinciden: el servidor no sabe si ya has estado aquí.
         Esto le dice que de este atributo no se encargue él. */
      suppressHydrationWarning
      style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}
    >
      {/* UNA VEZ POR SESIÓN, Y SE DECIDE ANTES DE PINTAR.
          La entrada está bien la primera vez; a la tercera es una puerta que
          hay que esperar para entrar en tu propia casa. Así que a quien ya la
          ha visto se le quita el estado aquí mismo.

          Y tiene que ser un guion suelto en el HTML, no un efecto de React: lo
          escondido viene escrito del servidor, y para cuando React se monta la
          página ya se ha pintado una vez. Esto se ejecuta mientras el navegador
          todavía está leyendo el documento —la caja de arriba ya existe, lo de
          abajo aún no—, así que nadie ve el parpadeo.

          `sessionStorage` y no `localStorage`: la sesión es la visita, y al
          volver otro día la portada se vuelve a presentar. */}
      {entrada && (
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var c=document.currentScript.parentElement;" +
              "if(sessionStorage.getItem('entrada-vista'))c.dataset.apertura='no';" +
              "else sessionStorage.setItem('entrada-vista','1')}catch(e){}",
          }}
        />
      )}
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
