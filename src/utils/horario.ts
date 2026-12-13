import { DIAS } from '@/components/horario-semanal'
import type { components } from '@/lib/api/schema'

// Textos de un bloque de clase, para las pantallas que muestran horarios.

type Bloque = components['schemas']['BloqueCursado']

/** «(T) Lun 13:50 a 15:30»; `dia` va de 1 (lunes) a 7. */
export const textoHora = (b: Pick<Bloque, 'tipo' | 'dia' | 'inicio' | 'fin'>) =>
  `(${b.tipo}) ${DIAS[b.dia - 1]} ${b.inicio.slice(0, 5)} a ${b.fin.slice(0, 5)}`

/** «Aula 301» o, si el bloque es de un grupo, «Lab. de Cómputo 2 · 90G». */
export const textoAula = (b: Bloque) =>
  b.grupo ? `${b.aula} · ${b.grupo}` : b.aula
