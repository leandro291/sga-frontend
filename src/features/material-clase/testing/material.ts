import type { components } from '@/lib/api/schema'

// Parte de lo que ve el Dr. Villanueva en 2026B: dos secciones, una con sílabo.
export type MaterialDocente = components['schemas']['MaterialDocente']
export type Seccion = components['schemas']['SeccionMaterial']
export type Semana = components['schemas']['SemanaDocente']
export type Material = components['schemas']['MaterialSemana']
export type MaterialEstudiante = components['schemas']['MaterialEstudiante']

export const URL_MATERIAL = 'http://localhost:8000/api/v1/docente/material'
export const URL_MATERIAL_ESTUDIANTE =
  'http://localhost:8000/api/v1/estudiante/material'

// Lunes 2026-08-31 + 7 días por semana; `hasta` es el sábado.
function dia(desdeLunes: number, suma: number) {
  const f = new Date(Date.UTC(2026, 7, 31 + desdeLunes + suma))
  return f.toISOString().slice(0, 10)
}

function semanas(material: Record<number, Material[]>): Semana[] {
  return Array.from({ length: 16 }, (_, i) => ({
    numero: i + 1,
    desde: dia(i * 7, 0),
    hasta: dia(i * 7, 5),
    tema: i === 0 ? 'Introducción a React' : null,
    material: material[i + 1] ?? [],
  }))
}

const UNIDADES = [
  { numero: 1, nombre: 'Fundamentos' },
  { numero: 2, nombre: 'Componentes' },
  { numero: 3, nombre: 'Datos' },
  { numero: 4, nombre: 'Despliegue' },
]

export const MATERIAL_SEMANA_1: Material[] = [
  {
    id: 1,
    tipo: 'archivo',
    titulo: 'Presentación de la semana 1',
    formato: 'pdf',
    bytes: 2_516_582,
    publicado_en: '2026-09-01T14:00:00Z',
    url: 'https://res.cloudinary.com/demo/raw/upload/s1.pdf',
  },
  {
    id: 2,
    tipo: 'enlace',
    titulo: 'Documentación de React',
    formato: null,
    bytes: null,
    publicado_en: '2026-09-02T14:00:00Z',
    url: 'https://react.dev',
  },
  {
    id: 3,
    tipo: 'grabacion',
    titulo: 'Clase del 1 de setiembre',
    formato: null,
    bytes: null,
    publicado_en: '2026-09-03T14:00:00Z',
    url: 'https://www.youtube.com/watch?v=demo',
  },
]

export const SECCION_CON_SILABO: Seccion = {
  id: 10,
  curso_codigo: 'ISEE503',
  curso_nombre: 'Programación Web II',
  seccion: '02S',
  silabo: {
    id: 90,
    formato: 'pdf',
    bytes: 1_048_576,
    publicado_en: '2026-08-30T14:00:00Z',
    url: 'https://res.cloudinary.com/demo/raw/upload/silabo.pdf',
  },
  unidades: UNIDADES,
  semanas: semanas({ 1: MATERIAL_SEMANA_1 }),
}

export const SECCION_SIN_SILABO: Seccion = {
  id: 11,
  curso_codigo: 'ISEE504',
  curso_nombre: 'Base de Datos II',
  seccion: '01S',
  silabo: null,
  unidades: UNIDADES,
  semanas: semanas({}),
}

export const MATERIAL: MaterialDocente = {
  periodo: { codigo: '2026B', inicio: '2026-08-31', fin: '2026-12-19' },
  semana_actual: 2,
  docente: 'Dr. Jorge Villanueva',
  secciones: [SECCION_CON_SILABO, SECCION_SIN_SILABO],
}

// Lo que ve Alejandra: cada curso con su docente.
export const MATERIAL_ESTUDIANTE: MaterialEstudiante = {
  periodo: MATERIAL.periodo,
  semana_actual: 2,
  secciones: [
    { ...SECCION_CON_SILABO, docente: 'Ing. Rosa Huamaní' },
    { ...SECCION_SIN_SILABO, docente: 'Mg. Pedro Cárdenas' },
  ],
}
