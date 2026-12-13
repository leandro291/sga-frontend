import type { components } from '@/lib/api/schema'

// Las secciones del Dr. Villanueva en el seed y la lista de ISEE504 02S.
export type SeccionesDocente = components['schemas']['SeccionesDocente']
export type Seccion = components['schemas']['SeccionDocente']
export type AlumnosDeSeccion = components['schemas']['AlumnosDeSeccion']
export type Alumno = components['schemas']['AlumnoDeSeccion']

export const URL_SECCIONES = 'http://localhost:8000/api/v1/docente/secciones'
export const urlAlumnos = (id: number) =>
  `http://localhost:8000/api/v1/secciones/${id}/alumnos`

export const SECCIONES: Seccion[] = [
  {
    id: 3,
    curso_codigo: 'ISEE302',
    curso_nombre: 'Física II',
    seccion: '03S',
    alumnos: 14,
    dias: [5],
  },
  {
    id: 1,
    curso_codigo: 'ISEE504',
    curso_nombre: 'Sistemas Digitales',
    seccion: '01S',
    alumnos: 22,
    dias: [2, 3],
  },
  {
    id: 2,
    curso_codigo: 'ISEE504',
    curso_nombre: 'Sistemas Digitales',
    seccion: '02S',
    alumnos: 22,
    dias: [4],
  },
]

export const DOCENTE: SeccionesDocente = {
  periodo: { codigo: '2026B', inicio: '2026-08-31', fin: '2026-12-19' },
  secciones: SECCIONES,
}

const unidades = (...notas: (number | null)[]) =>
  notas.map((nota, i) => ({ numero: i + 1, nota }))

// Alejandra: U4 en blanco; Renzo: desaprobado; Kevin: sin notas, promedio `null`.
export const ALEJANDRA: Alumno = {
  codigo: '2415210318',
  nombre: 'Quispe Huamán, Alejandra',
  unidades: unidades(13, 8, 12, null),
  promedio: 11,
  faltas: 2,
  asistencia: 94,
}

export const RENZO: Alumno = {
  codigo: '2415210322',
  nombre: 'Huamán Torres, Renzo Gabriel',
  unidades: unidades(13, 11, 12, 7),
  promedio: 9,
  faltas: 4,
  asistencia: 85,
}

export const KEVIN: Alumno = {
  codigo: '2315210411',
  nombre: 'Castillo Huerta, Kevin Jesús',
  unidades: unidades(null, null, null, null),
  promedio: null,
  faltas: 0,
  asistencia: 100,
}

export const ALUMNOS: AlumnosDeSeccion = {
  resumen: {
    alumnos: 3,
    asistencia_promedio: 93,
    promedio_parcial: 10.0,
    clases_registradas: 27,
    clases_programadas: 32,
  },
  alumnos: [KEVIN, RENZO, ALEJANDRA],
}
