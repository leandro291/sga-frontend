import { ChipEstado, type TonoEstado } from '@/components/chip-estado'
import { type Curso, textoEstado } from '../utils/formato'

const TONO: Record<Curso['estado'], TonoEstado> = {
  aprobado: 'exito',
  cursando: 'en-curso',
  habilitado: 'habilitado',
  pendiente: 'pendiente',
}

/** El estado de un curso del plan, con su nota si está aprobado. */
export function EstadoCurso({
  curso,
}: {
  curso: Pick<Curso, 'estado' | 'nota'>
}) {
  return <ChipEstado tono={TONO[curso.estado]}>{textoEstado(curso)}</ChipEstado>
}
