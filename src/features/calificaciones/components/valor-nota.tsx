import type { Celda } from '../utils/formato'

/** Una nota con su color; si falta, «—». El motivo y «desaprobatoria» van como texto solo para lectores de pantalla. */
export function ValorNota({ celda }: { celda: Celda }) {
  return (
    <span className={celda.clase}>
      {celda.texto}
      {celda.lector && <span className="sr-only"> {celda.lector}</span>}
    </span>
  )
}
