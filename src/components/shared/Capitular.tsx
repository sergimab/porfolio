import "./Capitular.css";

// LA CAPITULAR DE LA MARCA. Saca la primera letra del rótulo a su propio
// elemento para poder darle la cursiva de «sergiosamente», como en los
// titulares de las páginas de proyecto.
//
// Y ES UN ELEMENTO, NO UN `::first-letter`, aunque eso bastaría para cambiarle
// la letra. La capitular tiene que pintarse POR ENCIMA de la palabra que
// sigue, porque lo que le abre hueco es un borde que tapa lo que haya debajo
// (ver Capitular.css). Dentro de una línea se pinta en el orden del documento,
// así que la primera letra queda debajo de las siguientes; para levantarla hace
// falta posición y z-index, y ninguna de las dos se le puede dar a un
// `::first-letter`.
export default function Capitular({ children }: { children: string }) {
  const letras = Array.from(children);
  // La primera LETRA, no el primer carácter: un rótulo que empiece por comilla
  // o por signo de apertura pondría la cursiva en el signo y dejaría la letra
  // de palo seco.
  const i = letras.findIndex((c) => /\p{L}/u.test(c));
  if (i < 0) return <>{children}</>;
  return (
    <>
      {letras.slice(0, i).join("")}
      <span className="capitular">{letras[i]}</span>
      {letras.slice(i + 1).join("")}
    </>
  );
}
