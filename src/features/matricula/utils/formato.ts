import { DIAS } from '@/components/horario-semanal'
import type { components } from '@/lib/api/schema'

// Textos de la matrícula.

const ORDINALES = [
  'Primero',
  'Segundo',
  'Tercero',
  'Cuarto',
  'Quinto',
  'Sexto',
  'Séptimo',
  'Octavo',
  'Noveno',
  'Décimo',
]

/** «06 · Sexto». */
export function textoCiclo(ciclo: number) {
  return `${String(ciclo).padStart(2, '0')} · ${ORDINALES[ciclo - 1]}`
}

type Bloque = components['schemas']['Bloque']

/** «Lun 08:00–09:40»; `dia` va de 1 (lunes) a 7. */
export function textoBloque(b: Bloque) {
  return `${DIAS[b.dia - 1]} ${b.inicio.slice(0, 5)}–${b.fin.slice(0, 5)}`
}

/** El `detail` del error del back; un fallo de red no trae cuerpo. */
export function detalleDe(error: unknown) {
  if (error && typeof error === 'object' && 'detail' in error)
    return String(error.detail)
}
