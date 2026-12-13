// Estados de carga, error y vacío de una pantalla o de un bloque.

const boton = (texto: string) =>
  `h-11 flex-none rounded-md border border-borde-campo bg-superficie px-4 font-semibold ${texto} text-texto focus-visible:outline-2 focus-visible:outline-accion focus-visible:outline-offset-2`

// Fuera de una tarjeta, `Cargando` reserva alto para que la página no se encoja.
// Dentro de una tarjeta que ya trae su relleno (`enTarjeta`): sin relleno propio y
// con letra de 16 px. No se usa `cn`: un `text-16` le quita el color al `text-NN`.
const aire = (enTarjeta?: boolean) =>
  enTarjeta ? 'text-16' : 'min-h-[60dvh] px-5.5 py-7 text-15'

export function Cargando({ enTarjeta }: { enTarjeta?: boolean }) {
  return (
    <p role="status" className={`${aire(enTarjeta)} text-texto-2`}>
      Cargando…
    </p>
  )
}

export function ErrorCarga({
  mensaje,
  alReintentar,
  enTarjeta,
}: {
  mensaje: string
  alReintentar?: () => void
  enTarjeta?: boolean
}) {
  const texto = enTarjeta ? 'text-16' : 'text-15'
  return (
    <div
      className={`flex flex-wrap items-center gap-4 ${enTarjeta ? '' : 'px-5.5 py-7'}`}
    >
      <p role="alert" className={`font-semibold ${texto} text-peligro`}>
        {mensaje}
      </p>
      {alReintentar && (
        <button type="button" onClick={alReintentar} className={boton(texto)}>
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
        <button
          type="button"
          onClick={accion.alPulsar}
          className={boton('text-15')}
        >
          {accion.texto}
        </button>
      )}
    </div>
  )
}
