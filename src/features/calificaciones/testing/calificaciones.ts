import type { components } from '@/lib/api/schema'

// Calificaciones de Alejandra: el periodo en curso (U3 vencida, U4 pendiente) y uno
// finalizado con las 4 unidades. Los cursos son los de `mis-cursos/testing/cursos.ts`.
export type Calificaciones = components['schemas']['CalificacionesEstudiante']
export type Periodo = components['schemas']['PeriodoCalificado']
export type Curso = components['schemas']['CursoCalificado']
export type Unidad = components['schemas']['UnidadCalificada']

export const URL_CALIFICACIONES =
  'http://localhost:8000/api/v1/estudiante/calificaciones'

export const vencida = (
  numero: number,
  nota: number | null,
  limite: string,
): Unidad => ({ numero, nota, vencida: true, limite })

export const pendiente = (numero: number, limite = '2026-12-18'): Unidad => ({
  numero,
  nota: null,
  vencida: false,
  limite,
})

/** Una práctica por unidad, con la nota dada (`null` = sin nota). */
const evaluaciones = (...notas: (number | null)[]) =>
  notas.map((nota, i) => ({
    codigo: `P1U${i + 1}`,
    nombre: 'Práctica calificada 1',
    unidad: i + 1,
    peso: 25,
    nota,
  }))

export const WEB: Curso = {
  codigo: 'ISEE503',
  nombre: 'Programación Web II',
  seccion: '01S',
  docente: 'Ing. Rosa Huamaní',
  unidades: [
    vencida(1, 16, '2026-10-02'),
    vencida(2, 18, '2026-10-30'),
    vencida(3, 17, '2026-11-27'),
    pendiente(4),
  ],
  evaluaciones: evaluaciones(16, 18, 17, null),
  promedio: null,
}

export const DIGITALES: Curso = {
  codigo: 'ISEE504',
  nombre: 'Sistemas Digitales',
  seccion: '02S',
  docente: 'Dr. Jorge Villanueva',
  unidades: [
    vencida(1, 13, '2026-10-02'),
    vencida(2, 8, '2026-10-30'),
    vencida(3, 12, '2026-11-27'),
    pendiente(4),
  ],
  evaluaciones: evaluaciones(13, 8, 12, null),
  promedio: null,
}

export const BASE_DATOS: Curso = {
  codigo: 'ISEE402',
  nombre: 'Base de Datos II',
  seccion: '01S',
  docente: 'Mg. Pedro Cárdenas',
  unidades: [
    vencida(1, 14, '2026-05-08'),
    vencida(2, 12, '2026-06-05'),
    vencida(3, 15, '2026-07-03'),
    vencida(4, 9, '2026-07-24'),
  ],
  evaluaciones: evaluaciones(14, 12, 15, 9),
  promedio: 13,
}

export const EN_CURSO: Periodo = {
  periodo: '2026B',
  estado: 'en_curso',
  cursos: [WEB, DIGITALES],
}

export const FINALIZADO: Periodo = {
  periodo: '2026A',
  estado: 'finalizado',
  cursos: [BASE_DATOS],
}

export const CALIFICACIONES: Calificaciones = {
  periodos: [EN_CURSO, FINALIZADO],
}
