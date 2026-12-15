// EL FILTRO QUE CONVIERTE UN COLOR EN AGUJERO.
//
// La capitular de la marca se abre hueco con un borde grueso que tapa la letra
// de al lado (ver Capitular.css). El problema es que un borde PINTA, nunca
// borra: por mucho que se quiera un recorte, lo que queda alrededor del rasgo
// es el color del borde. Sobre el papel liso de un titular da igual, porque se
// le pone el color del fondo y no se nota; sobre la portada de una tarjeta se
// veía el negro.
//
// Así que el borde se pinta de un verde puro que no aparece en ninguna otra
// parte del rótulo —el texto es blanco y su sombra negra— y este filtro, puesto
// sobre el rótulo entero, le quita la opacidad a ese verde. Donde había borde
// no queda color: queda agujero, y por el agujero se ve la portada.
//
// LA MATRIZ, columna a columna (R, G, B, A y el término suelto):
//
//   opacidad = R - G + A
//
//     · blanco (1,1,1,a) → 1 - 1 + a = a. El texto conserva su opacidad y sus
//       bordes suavizados, que es lo que importa: tocarlos lo engordaría.
//     · verde  (0,1,0,1) → 0 - 1 + 1 = 0. Agujero.
//     · negro  (0,0,0,a) → 0 - 0 + a = a. La sombra del texto se queda.
//
//   Y el verde del borde, donde se mezcla con el blanco de la letra que hay
//   debajo, dejaría un filo verdoso. Por eso el canal verde de salida se toma
//   del rojo de entrada: el blanco sigue blanco, el negro sigue negro y esa
//   mezcla sale gris, que a media opacidad no se distingue de un borde
//   suavizado normal.
//
// OJO SI ALGÚN DÍA EL RÓTULO DEJA DE SER BLANCO. Esa última vuelta —tomar el
// verde de salida del rojo de entrada— solo respeta los grises: un rótulo de
// color se le iría de tono. Hoy los dos que lo usan son blancos y está puesto
// a mano en los dos sitios, así que no hay manera de que pase sin verlo.
//
// Va una sola vez en todo el documento, que es lo que es: una definición.
export default function FiltroRecorte() {
  return (
    <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: "absolute" }}>
      <defs>
        {/* En sRGB y no en el lineal que usan los filtros por defecto: las
            cuentas de arriba están hechas con los valores tal cual se ven, y
            en lineal el blanco y el verde no caen donde toca. */}
        <filter id="recorte-capitular" colorInterpolationFilters="sRGB">
          <feColorMatrix
            type="matrix"
            values="1  0 0 0 0
                    1  0 0 0 0
                    0  0 1 0 0
                    1 -1 0 1 0"
          />
        </filter>
      </defs>
    </svg>
  );
}
