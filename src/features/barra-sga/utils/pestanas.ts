import { INICIO, type Ventana } from './catalogo'

// La lista empieza siempre con INICIO, que no se cierra.
export const abrir = (abiertas: Ventana[], v: Ventana) =>
  abiertas.some((a) => a.id === v.id) ? abiertas : [...abiertas, v]

export const cerrar = (abiertas: Ventana[], id: string) =>
  id === INICIO.id ? abiertas : abiertas.filter((a) => a.id !== id)

/** A qué pestaña volver al cerrar la activa: la de su izquierda. */
export const anterior = (abiertas: Ventana[], id: string) =>
  abiertas[abiertas.findIndex((a) => a.id === id) - 1] ?? INICIO
