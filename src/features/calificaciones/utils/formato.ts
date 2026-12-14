import type { TonoEstado } from '@/components/chip-estado'
import type { components } from '@/lib/api/schema'
import { diaYMes } from '@/utils/fecha'
import { claseNota, NOTA_MINIMA } from '@/utils/notas'

type Unidad = components['schemas']['UnidadCalificada']

/** Una nota entera de 2 dígitos («09», «14»); con decimales, tal como llega y con coma. */
export const textoNota = (nota: number) =>
  String(nota).replace('.', ',').padStart(2, '0')

/** «02 oct»: el día con 2 dígitos y el mes abreviado, de una fecha `AAAA-MM-DD`. */
export function fechaCorta(iso: string) {
  const { dia, mes } = diaYMes(iso)
  return `${String(dia).padStart(2, '0')} ${mes}`
}

/** Lo que se pinta en una celda: el texto, su color y lo que añade el lector de pantalla. */
export type Celda = { texto: string; clase: string; lector: string }

export function celda(nota: number | null, sinNota = ''): Celda {
  if (nota === null)
    return { texto: '—', clase: claseNota(null), lector: sinNota }
  return {
    texto: textoNota(nota),
    clase: claseNota(nota),
    lector: nota < NOTA_MINIMA ? 'desaprobatoria' : '',
  }
}

/** La nota de una unidad llega solo con todas sus evaluaciones: el front no la inventa. */
export const celdaUnidad = (u: Unidad) =>
  celda(u.nota, u.vencida ? 'sin nota' : 'pendiente')

export const celdaPromedio = (promedio: number | null) =>
  celda(promedio, 'sin nota final todavía')

/** El chip de una evaluación sin nota, según si su unidad ya venció. */
export function chipSinNota(u: Unidad): { tono: TonoEstado; texto: string } {
  if (u.vencida) return { tono: 'peligro', texto: 'Sin nota · cuenta 0' }
  return {
    tono: 'aviso',
    texto: u.limite ? `Pendiente · ${fechaCorta(u.limite)}` : 'Pendiente',
  }
}
