import type { components } from '@/lib/api/schema'

// Calificaciones de Alejandra: el periodo en curso (U3 publicada, U4 pendiente) y uno
// finalizado con las 4 unidades. Los cursos son los de `mis-cursos/testing/cursos.ts`.
export type Calificaciones = components['schemas']['CalificacionesEstudiante']
export type Periodo = components['schemas']['PeriodoCalificado']
export type Curso = components['schemas']['CursoCalificado']
export type Unidad = components['schemas']['UnidadCalificada']

export const URL_CALIFICACIONES =
  'http://localhost:8000/api/v1/estudiante/calificaciones'

export const publicada = (
  numero: number,
  nota: number,
  el: string,
): Unidad => ({
  numero,
  nota,
  estado: 'publicada',
  limite: el,
  publicada_el: el,
})

export const pendiente = (numero: number, limite = '2026-12-18'): Unidad => ({
  numero,
  nota: null,
  estado: 'pendiente',
  limite,
  publicada_el: null,
})

const evaluaciones = [1, 2, 3, 4].map((unidad) => ({
  codigo: `P1U${unidad}`,
  nombre: 'Práctica calificada 1',
  unidad,
  peso: 25,
}))

export const WEB: Curso = {
  codigo: 'ISEE503',
  nombre: 'Programación Web II',
  seccion: '01S',
  docente: 'Ing. Rosa Huamaní',
  unidades: [
    publicada(1, 16, '2026-10-02'),
    publicada(2, 18, '2026-10-30'),
    publicada(3, 17, '2026-11-27'),
    pendiente(4),
  ],
  evaluaciones,
  promedio: null,
}

export const DIGITALES: Curso = {
  codigo: 'ISEE504',
  nombre: 'Sistemas Digitales',
  seccion: '02S',
  docente: 'Dr. Jorge Villanueva',
  unidades: [
    publicada(1, 13, '2026-10-02'),
    publicada(2, 8, '2026-10-30'),
    publicada(3, 12, '2026-11-27'),
    pendiente(4),
  ],
  evaluaciones,
  promedio: null,
}

export const BASE_DATOS: Curso = {
  codigo: 'ISEE402',
  nombre: 'Base de Datos II',
  seccion: '01S',
  docente: 'Mg. Pedro Cárdenas',
  unidades: [
    publicada(1, 14, '2026-05-08'),
    publicada(2, 12, '2026-06-05'),
    publicada(3, 15, '2026-07-03'),
    publicada(4, 9, '2026-07-24'),
  ],
  evaluaciones,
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
