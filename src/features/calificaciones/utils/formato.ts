import type { TonoEstado } from '@/components/chip-estado'
import type { components } from '@/lib/api/schema'
import { diaYMes } from '@/utils/fecha'
import { claseNota, NOTA_MINIMA } from '@/utils/notas'

type Unidad = components['schemas']['UnidadCalificada']
type Estado = Unidad['estado']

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

function celda(nota: number | null, sinNota: string): Celda {
  if (nota === null)
    return { texto: '—', clase: claseNota(null), lector: sinNota }
  return {
    texto: textoNota(nota),
    clase: claseNota(nota),
    lector: nota < NOTA_MINIMA ? 'desaprobatoria' : '',
  }
}

const SIN_NOTA: Record<Estado, string> = {
  pendiente: 'pendiente',
  sin_publicar: 'sin publicar',
  publicada: 'sin nota',
}

/** La nota de una unidad solo se muestra si está publicada: el front no la inventa. */
export const celdaUnidad = (u: Unidad) =>
  celda(u.estado === 'publicada' ? u.nota : null, SIN_NOTA[u.estado])

export const celdaPromedio = (promedio: number | null) =>
  celda(promedio, 'sin nota final todavía')

/** El chip de «Estructura» según el estado de la unidad de la evaluación. */
export function chipUnidad(u: Unidad): { tono: TonoEstado; texto: string } {
  const con = (texto: string, fecha: string | null) =>
    fecha ? `${texto} · ${fechaCorta(fecha)}` : texto
  if (u.estado === 'publicada')
    return { tono: 'exito', texto: con('Publicada', u.publicada_el) }
  if (u.estado === 'pendiente')
    return { tono: 'aviso', texto: con('Pendiente', u.limite) }
  return { tono: 'peligro', texto: 'Sin publicar · cuenta 0' }
}
