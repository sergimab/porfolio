// EL NOMBRE GRANDE DE LA PORTADA.
//
// «sergiosamente» con la ese y la eme en la cursiva de la marca, que es el
// mismo recurso de los títulos del sitio: allí es la primera letra la que va en
// script, y aquí son dos, la que abre el nombre y la que abre «mente».
//
// Las posiciones van por número de letra y no buscando la letra por su nombre:
// en «sergiosamente» hay DOS eses, y buscar «la s» habría puesto en cursiva la
// primera que apareciera sin que se pudiera elegir cuál.
export default function NombreScript({
  texto = "sergiosamente",
  script = [0, 8],
  className,
}: {
  texto?: string;
  /** Qué letras van en cursiva, contando desde cero. */
  script?: number[];
  className?: string;
}) {
  return (
    <span className={`nombre-script${className ? ` ${className}` : ""}`} aria-label={texto}>
      {[...texto].map((letra, i) => (
        <span key={i} className={script.includes(i) ? "ns-script" : undefined} aria-hidden="true">
          {letra}
        </span>
      ))}
    </span>
  );
}
