import "./Capitular.css";

// LA CAPITULAR DE LA MARCA. Saca la primera letra del rótulo a su propio
// elemento para poder darle la cursiva de «sergiosamente», como en los
// titulares de las páginas de proyecto.
//
// Y ES UN ELEMENTO, NO UN `::first-letter`. Con el pseudoelemento la letra es
// la que el navegador decide que es la primera, y eso incluye los signos: un
// rótulo que empiece por comilla o por apertura de interrogación pondría la
// cursiva en el signo y dejaría la letra de palo seco. Aquí se busca la primera
// LETRA de verdad.
//
// Siendo un elemento, además, se le puede dar posición y z-index, que a un
// `::first-letter` no. Ahora mismo no hace falta —ver el apartado del borde en
// Capitular.css—, pero es lo que permitiría montarla sobre la palabra si algún
// día se quiere.
export default function Capitular({ children }: { children: string }) {
  const letras = Array.from(children);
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
