import type { components } from '@/lib/api/schema'

export type Registro = components['schemas']['RegistroDeNotas']
type Alumno = components['schemas']['AlumnoDeNotas']

export const urlNotas = (id: number) =>
  `http://localhost:8000/api/v1/secciones/${id}/notas`
export const urlExcel = (id: number) => `${urlNotas(id)}/excel`

const evaluacion = (unidad: number, editable: boolean) => ({
  codigo: `P1U${unidad}`,
  nombre: `Práctica calificada 1 · Unidad ${unidad}`,
  unidad,
  peso: 25,
  editable,
})

const alumno = (
  detalle_id: number,
  codigo: string,
  nombre: string,
  notas: [number, number, number, number | null],
  prom_final: number | null,
): Alumno => ({
  detalle_id,
  codigo,
  nombre,
  notas: { P1U1: notas[0], P1U2: notas[1], P1U3: notas[2], P1U4: notas[3] },
  prom_final,
})

export const ALVARADO = alumno(
  10,
  '2415210302',
  'Alvarado Ccori, Diego Armando',
  [12, 14, 13, 15],
  14,
)
export const CASTILLO = alumno(
  11,
  '2315210411',
  'Castillo Huerta, Kevin Jesús',
  [9, 10, 8, null],
  9,
)

// ISEE504 02S en el seed: U1 a U3 cerradas y la U4 abierta, con una nota sin registrar.
export const NOTAS: Registro = {
  evaluaciones: [
    evaluacion(1, false),
    evaluacion(2, false),
    evaluacion(3, false),
    evaluacion(4, true),
  ],
  unidades: [1, 2, 3, 4].map((numero) => ({
    numero,
    limite: `2026-${numero === 4 ? '12-18' : `0${numero + 5}-30`}`,
    publicada: numero < 4,
    vencida: numero < 4,
  })),
  resumen: { alumnos: 2, registradas: 1, esperadas: 2 },
  alumnos: [ALVARADO, CASTILLO],
}

/** Lo que responde el servidor tras guardar 14,25 a Alvarado y 12 a Castillo. */
export const GUARDADAS: Registro = {
  ...NOTAS,
  resumen: { alumnos: 2, registradas: 2, esperadas: 2 },
  alumnos: [
    { ...ALVARADO, notas: { ...ALVARADO.notas, P1U4: 14.25 }, prom_final: 14 },
    { ...CASTILLO, notas: { ...CASTILLO.notas, P1U4: 12 }, prom_final: 11 },
  ],
}

/** Sin unidades abiertas: nada se edita. */
export const CERRADAS: Registro = {
  ...NOTAS,
  evaluaciones: NOTAS.evaluaciones.map((e) => ({ ...e, editable: false })),
  unidades: NOTAS.unidades.map((u) => ({
    ...u,
    publicada: true,
    vencida: true,
  })),
  resumen: { alumnos: 2, registradas: 0, esperadas: 0 },
}
