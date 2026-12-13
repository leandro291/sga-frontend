/** Foco visible de botones y enlaces (contraste 3:1 y separación). */
export const foco =
  'focus-visible:outline-2 focus-visible:outline-accion focus-visible:outline-offset-2'

/**
 * Botón de una fila clicable de `Tabla` (con `clicable`): su capa `::after` cubre toda la fila y
 * el foco se dibuja en ella, no en el texto. Cualquier otro control de la fila debe llevar `relative z-10`.
 */
export const botonDeFila =
  'after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-accion'

// Entrada de las ventanas: se repite en cada apertura y al cerrar desaparecen al instante.

/** Hoja que sube desde abajo. */
export const ENTRADA_HOJA =
  'motion-safe:animate-in motion-safe:slide-in-from-bottom motion-safe:duration-300 motion-safe:ease-out'

/** Confirmación: hoja desde abajo en el celular, cuadro centrado en escritorio. */
export const ENTRADA_CONFIRMACION =
  'motion-safe:animate-in motion-safe:max-lg:slide-in-from-bottom motion-safe:max-lg:duration-300 motion-safe:max-lg:ease-out motion-safe:lg:fade-in motion-safe:lg:zoom-in-95 motion-safe:lg:duration-200'
