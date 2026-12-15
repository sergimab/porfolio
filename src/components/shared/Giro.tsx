import "./Giro.css";

// EL RÓTULO QUE DA LA VUELTA. Al acercarse a un botón, cada letra sale por
// arriba y entra otra idéntica por abajo, una detrás de otra de izquierda a
// derecha. La palabra acaba exactamente como estaba: no cambia nada, solo se
// mueve, que es justo lo que hace que el botón se note vivo sin distraer.
//
// CÓMO. Cada letra va en una cajita que recorta, y dentro lleva la misma letra
// DOS VECES, una encima de otra. Al acercarse, la columna de dos sube su propia
// mitad: la de arriba se va fuera del recorte y la de abajo ocupa su sitio. Con
// un retraso creciente por letra sale la cascada.
//
// Y no se hace con un bucle de JavaScript ni con una librería de animación: son
// dos elementos y una transición por letra, que el navegador resuelve en el
// compositor. Un rótulo de diez letras no cuesta nada.
//
// PARA QUIEN NO VE LA PANTALLA, el texto va una sola vez y entero, en un span
// escondido, y las letras sueltas quedan ocultas al lector. Sin eso, un rótulo
// partido en cajitas se lee letra por letra, y con cada letra repetida dos
// veces, peor todavía.
//
// Ese span lleva clase PROPIA y no la `.sr-only` del sitio: esa vive en la hoja
// de la portada, y una página que no la cargara enseñaría el rótulo dos veces,
// el escondido y el de las letras.

// EL RETRASO ENTRE LETRA Y LETRA, CON TOPE. A 26 ms por letra, un rótulo corto
// como «Branding» tarda medio segundo y se lee como un gesto; pero «Entregables
// imprenta», que tiene veinte, se iría a tres cuartos de segundo solo de
// cascada, y lo que era un guiño se convierte en una espera.
//
// Así que lo que se fija es la COLA ENTERA, no el paso: da igual lo largo que
// sea el rótulo, la última letra nunca arranca más tarde de 220 ms. En los
// cortos el paso sale de 26 y no se toca; en los largos se aprieta solo.
const COLA_MS = 220;
const PASO_MAX_MS = 26;

export default function Giro({ children }: { children: string }) {
  const letras = Array.from(children);
  const paso = Math.min(PASO_MAX_MS, COLA_MS / Math.max(letras.length - 1, 1));
  return (
    <span className="giro" style={{ ["--giro-paso" as string]: `${paso.toFixed(1)}ms` }}>
      <span className="giro-solo-lectores">{children}</span>
      <span className="giro-letras" aria-hidden="true">
        {letras.map((letra, i) => (
          <span key={i} className="giro-letra" style={{ ["--giro-i" as string]: i }}>
            {/* El espacio en blanco, duro. Uno normal dentro de una caja que
                recorta se queda sin anchura al colapsar, y las palabras de un
                rótulo de dos se pegaban la una a la otra. */}
            <span className="giro-par">
              <span>{letra === " " ? " " : letra}</span>
              <span>{letra === " " ? " " : letra}</span>
            </span>
          </span>
        ))}
      </span>
    </span>
  );
}
