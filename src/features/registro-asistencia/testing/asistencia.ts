import type { components } from '@/lib/api/schema'

type Sesion = components['schemas']['Sesion']
type Detalle = components['schemas']['SesionDetalle']
type Alumno = components['schemas']['AlumnoDeSesion']

const API = 'http://localhost:8000/api/v1'
export const urlSesiones = (seccion: number) =>
  `${API}/secciones/${seccion}/sesiones`
export const urlSesion = (seccion: number, horario: number, semana: number) =>
  `${urlSesiones(seccion)}/${horario}/${semana}`

export const SECCION: components['schemas']['SeccionDocente'] = {
  id: 2,
  curso_codigo: 'ISEE504',
  curso_nombre: 'Sistemas Digitales',
  seccion: '02S',
  alumnos: 3,
  dias: [4],
}

const TEORIA = {
  horario_id: 1,
  tipo: 'T',
  grupo: null,
  inicio: '08:00:00',
  fin: '09:40:00',
  aula: 'Aula 302',
} as const

export const REGISTRADA: Sesion = {
  ...TEORIA,
  semana: 13,
  fecha: '2026-11-26',
  estado: 'registrada',
  ahora: false,
}
export const AHORA: Sesion = {
  ...TEORIA,
  semana: 14,
  fecha: '2026-12-03',
  estado: 'pendiente',
  ahora: true,
}
export const PROGRAMADA: Sesion = {
  horario_id: 2,
  semana: 14,
  tipo: 'L',
  grupo: '90G',
  fecha: '2026-12-04',
  inicio: '11:20:00',
  fin: '13:00:00',
  aula: 'Lab. de Física 1',
  estado: 'programada',
  ahora: false,
}
export const SESIONES: Sesion[] = [REGISTRADA, AHORA, PROGRAMADA]

export const ALUMNOS: Alumno[] = [
  {
    detalle_id: 11,
    codigo: '2415210302',
    nombre: 'Alvarado Ccori, Diego Armando',
    estado: null,
    faltas: 0,
    programadas: 32,
    inhabilitado: false,
  },
  {
    detalle_id: 12,
    codigo: '2315210411',
    nombre: 'Castillo Huerta, Kevin Jesús',
    estado: null,
    faltas: 10,
    programadas: 32,
    inhabilitado: true,
  },
  {
    detalle_id: 13,
    codigo: '2415210318',
    nombre: 'Quispe Huamán, Alejandra',
    estado: null,
    faltas: 2,
    programadas: 32,
    inhabilitado: false,
  },
]

/** El detalle de una sesión con esas marcas, en el orden de `ALUMNOS`. */
export function detalleDe(
  sesion: Sesion,
  marcas: Alumno['estado'][] = [],
  registrada_en: string | null = null,
): Detalle {
  const alumnos = ALUMNOS.map((a, i) => ({ ...a, estado: marcas[i] ?? null }))
  return {
    ...sesion,
    registrada_en,
    marcados: alumnos.filter((a) => a.estado).length,
    alumnos,
  }
}

export const DETALLE_AHORA = detalleDe(AHORA)
export const DETALLE_REGISTRADA = detalleDe(
  REGISTRADA,
  ['A', 'F', 'T'],
  // 10:15 en Lima.
  '2026-11-26T15:15:00Z',
)
