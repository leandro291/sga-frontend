import type { components } from '@/lib/api/schema'

export type Alumno = components['schemas']['AlumnoDeSesion']
export type Marca = NonNullable<Alumno['estado']>
/** El borrador de una sesión, por `detalle_id`; solo lo que se tocó. */
export type Marcas = Record<number, Marca>

export const MARCAS: Record<Marca, { texto: string; clases: string }> = {
  A: {
    texto: 'Asistió',
    clases: 'text-exito peer-checked:border-exito peer-checked:bg-exito',
  },
  T: {
    texto: 'Tardanza',
    clases: 'text-aviso peer-checked:border-aviso peer-checked:bg-aviso',
  },
  F: {
    texto: 'Falta',
    clases: 'text-peligro peer-checked:border-peligro peer-checked:bg-peligro',
  },
  J: {
    texto: 'Justificada',
    clases:
      'text-marino-2 peer-checked:border-marino-2 peer-checked:bg-marino-2',
  },
}

export const LETRAS = Object.keys(MARCAS) as Marca[]

/** Los alumnos con el borrador encima de lo guardado. */
export const conBorrador = (alumnos: Alumno[], borrador: Marcas = {}) =>
  alumnos.map((a) => ({ ...a, estado: borrador[a.detalle_id] ?? a.estado }))

export const sinMarcar = (alumnos: Alumno[]) => alumnos.filter((a) => !a.estado)

/** «A» para los que no tienen marca; a los demás no los toca. */
export const faltantesComoAsistio = (alumnos: Alumno[]): Marcas =>
  Object.fromEntries(sinMarcar(alumnos).map((a) => [a.detalle_id, 'A']))

export function totales(alumnos: Alumno[]): Record<Marca, number> {
  const n = { A: 0, T: 0, F: 0, J: 0 }
  for (const { estado } of alumnos) if (estado) n[estado]++
  return n
}
