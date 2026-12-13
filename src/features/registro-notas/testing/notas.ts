import type { components } from '@/lib/api/schema'

export type Registro = components['schemas']['RegistroDeNotas']
type Alumno = components['schemas']['AlumnoDeNotas']

export const urlNotas = (id: number) =>
  `http://localhost:8000/api/v1/secciones/${id}/notas`
export const urlExcel = (id: number) => `${urlNotas(id)}/excel`
export const urlPublicar = (id: number, unidad: number) =>
  `http://localhost:8000/api/v1/secciones/${id}/unidades/${unidad}/publicar`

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
    publicada: numero < 4,
    publicada_en: numero < 4 ? `2026-0${numero + 5}-30T23:00:00Z` : null,
    vencida: numero < 4,
    notas_faltantes: numero === 4 ? 1 : 0,
  })),
  resumen: { alumnos: 2, registradas: 1, esperadas: 2 },
  alumnos: [ALVARADO, CASTILLO],
}

/** Lo que responde el servidor tras guardar 14,25 a Alvarado y 12 a Castillo. */
export const GUARDADAS: Registro = {
  ...NOTAS,
  unidades: NOTAS.unidades.map((u) => ({ ...u, notas_faltantes: 0 })),
  resumen: { alumnos: 2, registradas: 2, esperadas: 2 },
  alumnos: [
    // (12 + 14 + 13 + 14,25) / 4 = 13,31 y (9 + 10 + 8 + 12) / 4 = 9,75, como los calcula el servidor.
    { ...ALVARADO, notas: { ...ALVARADO.notas, P1U4: 14.25 }, prom_final: 13 },
    { ...CASTILLO, notas: { ...CASTILLO.notas, P1U4: 12 }, prom_final: 10 },
  ],
}

/** Lo que responde el servidor al publicar la U4 de `GUARDADAS`: nada queda editable. */
export const PUBLICADA: Registro = {
  ...GUARDADAS,
  evaluaciones: GUARDADAS.evaluaciones.map((e) => ({ ...e, editable: false })),
  unidades: GUARDADAS.unidades.map((u) => ({
    ...u,
    publicada: true,
    publicada_en: u.publicada_en ?? '2026-12-11T15:00:00Z',
  })),
  resumen: { alumnos: 2, registradas: 0, esperadas: 0 },
}

/** Sin unidades abiertas: nada se edita. La U4 publicada cuenta 0 a Castillo: (9 + 10 + 8 + 0) / 4 = 6,75. */
export const CERRADAS: Registro = {
  ...PUBLICADA,
  alumnos: [ALVARADO, { ...CASTILLO, prom_final: 7 }],
}

/** Vencida la U4 sin publicar: el acta ya está cerrada. */
export const ACTA_CERRADA: Registro = {
  ...CERRADAS,
  acta_cerrada: true,
  unidades: NOTAS.unidades.map((u) => ({ ...u, vencida: true })),
  // La U4 vencida sin publicar cuenta 0: (12 + 14 + 13 + 0) / 4 = 9,75 y (9 + 10 + 8 + 0) / 4 = 6,75.
  alumnos: [
    { ...ALVARADO, prom_final: 10 },
    { ...CASTILLO, prom_final: 7 },
  ],
}

/** Venció una unidad sin publicarse y el acta sigue abierta. */
export const VENCIDA_SIN_PUBLICAR: Registro = {
  ...CERRADAS,
  unidades: NOTAS.unidades.map((u) => ({
    ...u,
    vencida: true,
    publicada: u.numero < 3,
    publicada_en: u.numero < 3 ? u.publicada_en : null,
  })),
  // U3 y U4 vencidas sin publicar cuentan 0: (12 + 14) / 4 = 6,5 y (9 + 10) / 4 = 4,75.
  alumnos: [
    { ...ALVARADO, prom_final: 7 },
    { ...CASTILLO, prom_final: 5 },
  ],
}

type UnidadDePrueba = {
  vencida?: boolean
  publicada?: boolean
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
      publicada: u.publicada ?? false,
    })),
    alumnos: [],
  }
  return { registro, notas }
}
