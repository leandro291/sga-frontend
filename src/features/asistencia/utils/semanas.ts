/** Semanas del periodo (regla del backend: 16 por bloque). */
export const SEMANAS = 16

const entre = (desde: number, tamano: number) =>
  Math.min(Math.max(desde, 1), SEMANAS - tamano + 1)

/** Primera semana de la ventana que abre en la actual: la deja de última, o la primera si aún no llega. */
export const ventanaInicial = (semanaActual: number | null, tamano: number) =>
  entre((semanaActual ?? 1) - tamano + 1, tamano)

/** Corre la ventana `tamano` semanas hacia atrás (-1) o adelante (1), sin salir de 1 a 16. */
export const moverVentana = (desde: number, tamano: number, sentido: -1 | 1) =>
  entre(desde + sentido * tamano, tamano)

export const esExtremo = (desde: number, tamano: number, sentido: -1 | 1) =>
  moverVentana(desde, tamano, sentido) === desde

/** Las semanas visibles: `[9, 10, …, 16]`. */
export const semanasDe = (desde: number, tamano: number) =>
  Array.from({ length: tamano }, (_, i) => desde + i)
