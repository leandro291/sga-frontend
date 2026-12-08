// Estados de carga, error y vacío de una pantalla o de un bloque.

const boton =
  'h-11 flex-none rounded-md border border-borde-campo bg-superficie px-4 font-semibold text-15 text-texto focus-visible:outline-2 focus-visible:outline-accion focus-visible:outline-offset-2'

export function Cargando() {
  return (
    <p role="status" className="px-5.5 py-7 text-15 text-texto-2">
      Cargando…
    </p>
  )
}

export function ErrorCarga({
  mensaje,
  alReintentar,
}: {
  mensaje: string
  alReintentar?: () => void
}) {
  return (
    <div className="flex flex-wrap items-center gap-4 px-5.5 py-7">
      <p role="alert" className="font-semibold text-15 text-peligro">
        {mensaje}
      </p>
      {alReintentar && (
        <button type="button" onClick={alReintentar} className={boton}>
          Reintentar
        </button>
      )}
    </div>
  )
}

export function Vacio({
  mensaje,
  accion,
}: {
  mensaje: string
  accion?: { texto: string; alPulsar: () => void }
}) {
  return (
    <div className="flex flex-wrap items-center gap-4 px-5.5 py-7 text-15 text-texto-2">
      <p>{mensaje}</p>
      {accion && (
        <button type="button" onClick={accion.alPulsar} className={boton}>
          {accion.texto}
        </button>
      )}
    </div>
  )
}
