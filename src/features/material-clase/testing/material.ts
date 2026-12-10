import { vi } from 'vitest'
import { fetchClient } from '@/lib/api/client'
import type { components } from '@/lib/api/schema'

// Parte de lo que ve el Dr. Villanueva en 2026B: dos secciones, una con sílabo.
export type MaterialDocente = components['schemas']['MaterialDocente']
export type Seccion = components['schemas']['SeccionMaterial']
export type Semana = components['schemas']['SemanaDocente']
export type Material = components['schemas']['MaterialSemana']

export const URL_MATERIAL = 'http://localhost:8000/api/v1/docente/material'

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
    formato: 'PDF',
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
    formato: 'PDF',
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

/**
 * jsdom y el `fetch` de Node no se entienden con `FormData` (la petición muere
 * antes de llegar a MSW), así que la subida se prueba sin red: se espía `POST`,
 * se le da una respuesta y se lee lo que el serializador habría enviado.
 */
export function simularSubida(estado = 201, detail?: string) {
  const POST = vi.spyOn(fetchClient, 'POST').mockResolvedValue({
    response: new Response(null, { status: estado }),
    ...(detail ? { error: { detail } } : {}),
  } as never)
  return {
    POST,
    /** Ruta, `seccion_id` y campos del último `POST`. */
    enviado() {
      const [ruta, opciones] = POST.mock.calls.at(-1) as unknown as [
        string,
        {
          params: { path: { seccion_id: number } }
          bodySerializer: () => FormData
        },
      ]
      const campos: Record<string, FormDataEntryValue> = {}
      opciones.bodySerializer().forEach((valor, clave) => {
        campos[clave] = valor
      })
      return { ruta, seccionId: opciones.params.path.seccion_id, campos }
    },
  }
}
