import type { components } from '@/lib/api/schema'
import { textoDia } from '@/utils/fecha'

type Matricula = components['schemas']['Matricula']

/**
 * Matrícula congelada: el back devuelve la matrícula del periodo en curso con
 * `habilita_desde`. Sin esa fecha no pinta nada. Lo demás (casillas,
 * «Matricular», constancia) ya sale como en cualquier matrícula completada.
 */
export function AvisoCongelada({ matricula }: { matricula: Matricula }) {
  if (!matricula.habilita_desde) return null
  return (
    <p className="rounded-lg border border-aviso/30 bg-aviso-suave px-4 py-3 text-15 text-aviso lg:px-7 lg:py-4">
      Tu matrícula {matricula.periodo} está en curso. Podrás matricularte en el
      siguiente periodo desde el {textoDia(matricula.habilita_desde)}, cuando se
      cierren las actas.
    </p>
  )
}
