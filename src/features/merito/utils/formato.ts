import type { components } from '@/lib/api/schema'

type Periodo = components['schemas']['PeriodoMerito']
type Merito = components['schemas']['Merito']

/** Podio: los tres primeros puestos (con empate puede haber más de tres). */
export const enPodio = (m: Merito | null) => m !== null && m.puesto <= 3

export const ordinal = (puesto: number) => `${puesto}.º`
export const ciclo = (n: number) => String(n).padStart(2, '0')
export const promedio = (n: number) => n.toFixed(2)
export const anioDe = (codigo: string) => codigo.slice(0, 4)

/** Escritorio: «Promedio 14.40» en el podio, «Puesto 19 de 48» fuera de él, «En curso». */
export function detalle({ merito: m }: Periodo) {
  if (!m) return 'En curso'
  const base = enPodio(m)
    ? `Promedio ${promedio(m.promedio)}`
    : `Puesto ${m.puesto} de ${m.total}`
  return m.empate ? `${base} · empate` : base
}

/** Celular: «2.º puesto», «Puesto 19» o «En curso». */
export function detalleCorto({ merito: m }: Periodo) {
  if (!m) return 'En curso'
  const base = enPodio(m) ? `${ordinal(m.puesto)} puesto` : `Puesto ${m.puesto}`
  return m.empate ? `${base} (empate)` : base
}

/** El texto del estado vacío: sin periodos, en curso o fuera del podio. */
export function textoVacio(p: Periodo | undefined) {
  if (!p) return 'Aún no tienes periodos registrados.'
  if (!p.merito)
    return `El orden de mérito de ${p.periodo} se publica al cierre del periodo.`
  return `No figuras entre los tres primeros puestos de ${p.periodo}.`
}

/** Los años de los periodos, en el orden en que llegan (del más nuevo al más viejo). */
export const aniosDe = (periodos: Periodo[]) => [
  ...new Set(periodos.map((p) => anioDe(p.periodo))),
]
