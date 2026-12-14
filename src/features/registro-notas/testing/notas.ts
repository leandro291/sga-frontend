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
  7,
)

// ISEE504 02S en el seed: U1 a U3 cerradas y la U4 abierta, con una nota sin registrar.
export const NOTAS: Registro = {
  acta_cerrada: false,
  evaluaciones: [
    evaluacion(1, false),
    evaluacion(2, false),
    evaluacion(3, false),
    evaluacion(4, true),
  ],
  unidades: [1, 2, 3, 4].map((numero) => ({
    numero,
    limite: `2026-${numero === 4 ? '12-18' : `0${numero + 5}-30`}`,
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
    // (12 + 14 + 13 + 14,25) / 4 = 13,31 y (9 + 10 + 8 + 12) / 4 = 9,75, como los calcula el servidor.
    { ...ALVARADO, notas: { ...ALVARADO.notas, P1U4: 14.25 }, prom_final: 13 },
    { ...CASTILLO, notas: { ...CASTILLO.notas, P1U4: 12 }, prom_final: 10 },
  ],
}

/** Vencidas las 4 unidades: nada se edita. La U4 sin nota vale 0 a Castillo: (9 + 10 + 8 + 0) / 4 = 6,75. */
export const CERRADAS: Registro = {
  ...NOTAS,
  evaluaciones: NOTAS.evaluaciones.map((e) => ({ ...e, editable: false })),
  unidades: NOTAS.unidades.map((u) => ({ ...u, vencida: true })),
  resumen: { alumnos: 2, registradas: 0, esperadas: 0 },
}

export const ACTA_CERRADA: Registro = { ...CERRADAS, acta_cerrada: true }

type UnidadDePrueba = {
  vencida?: boolean
  /** Peso y nota de cada evaluación de la unidad (`null` = sin nota). */
  evaluaciones: [peso: number, nota: number | null][]
}

/** Un `Registro` sin alumnos y las notas de uno, armados con las unidades dadas; los códigos son `U1E1`, `U1E2`… */
export function registroDe(unidades: UnidadDePrueba[]) {
  const notas: Record<string, number | null> = {}
  const evaluaciones = unidades.flatMap((u, i) =>
    u.evaluaciones.map(([peso, nota], j) => {
      const codigo = `U${i + 1}E${j + 1}`
      notas[codigo] = nota
      return {
        codigo,
        nombre: codigo,
        unidad: i + 1,
        peso,
        editable: false,
      }
    }),
  )
  const registro: Registro = {
    ...NOTAS,
    evaluaciones,
    unidades: unidades.map((u, i) => ({
      ...NOTAS.unidades[0],
      numero: i + 1,
      vencida: u.vencida ?? false,
    })),
    alumnos: [],
  }
  return { registro, notas }
}
