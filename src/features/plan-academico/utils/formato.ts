import type { components } from '@/lib/api/schema'

export type Curso = components['schemas']['CursoPlan']
export type CicloPlan = components['schemas']['CicloPlan']
export type Estado = Curso['estado']
/** Un curso del plan que se ve: en otro plan no trae estado, nota ni periodo. */
export type CursoVisto = components['schemas']['CursoDeUnPlan'] &
  Partial<Pick<Curso, 'estado' | 'nota' | 'periodo'>>

export const conEstado = (c: CursoVisto): c is Curso => c.estado !== undefined

const NOMBRES = [
  'Primero',
  'Segundo',
  'Tercero',
  'Cuarto',
  'Quinto',
  'Sexto',
  'Séptimo',
  'Octavo',
  'Noveno',
  'Décimo',
]

const dos = (n: number) => String(n).padStart(2, '0')

/** «05 - Quinto» (cabecera del plan). */
export const cicloCorto = (n: number) => `${dos(n)} - ${NOMBRES[n - 1] ?? ''}`
/** «Ciclo 05 · Quinto» (título de cada ciclo). */
export const cicloTitulo = (n: number) =>
  `Ciclo ${dos(n)} · ${NOMBRES[n - 1] ?? ''}`
/** «05 · Quinto» (detalle del curso). */
export const cicloDetalle = (n: number) => `${dos(n)} · ${NOMBRES[n - 1] ?? ''}`

/** «Plan de estudios 2026» → «plan 2026». */
export const planCorto = (nombre: string) =>
  nombre.replace(/^Plan de estudios/, 'plan')

export const promedio = (n: number | null) => (n === null ? '—' : n.toFixed(2))

const plural = (n: number, uno: string, varios: string) =>
  `${n} ${n === 1 ? uno : varios}`

/** El tipo de hora lectiva sale de las horas semanales del curso. */
export function tipoDeHoras(c: CursoVisto) {
  if (c.horas_teoria > 0 && c.horas_laboratorio > 0)
    return 'Teórico-Laboratorio'
  if (c.horas_teoria > 0) return 'Teórico-Práctico'
  return 'Práctico'
}

export const horasPorSemana = (c: CursoVisto) =>
  `Teoría ${c.horas_teoria} · Práctica ${c.horas_practica} · Laboratorio ${c.horas_laboratorio}`

export const PALABRA_ESTADO: Record<Estado, string> = {
  aprobado: 'Aprobado',
  cursando: 'En curso',
  habilitado: 'Requisitos listos',
  pendiente: 'Falta requisito',
}

/** «Aprobado · 15» si hay nota; si no, solo el estado. */
export const textoEstado = (c: Pick<Curso, 'estado' | 'nota'>) =>
  c.estado === 'aprobado' && c.nota !== null
    ? `${PALABRA_ESTADO.aprobado} · ${c.nota}`
    : PALABRA_ESTADO[c.estado]

/** Resumen de un ciclo con los números de `ciclos[]`. */
export function resumenCiclo(c: CicloPlan) {
  const partes = [plural(c.cursos, 'curso', 'cursos'), `${c.creditos} créditos`]
  if (c.aprobados === c.cursos) partes.push('todos aprobados')
  else {
    if (c.aprobados) partes.push(plural(c.aprobados, 'aprobado', 'aprobados'))
    if (c.cursando) partes.push(`${c.cursando} en curso`)
    if (c.por_llevar) partes.push(`${c.por_llevar} por llevar`)
  }
  return partes.join(' · ')
}

/** «A, B y C». */
export const lista = (items: string[]) =>
  items.length > 1
    ? `${items.slice(0, -1).join(', ')} y ${items[items.length - 1]}`
    : (items[0] ?? '')
