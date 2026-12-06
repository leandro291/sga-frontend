import { useSalud } from '../api/use-salud'

export function EstadoSalud() {
  const { data, error, isPending } = useSalud()

  // El 503 (BD caída) llega en `error` con el cuerpo ya parseado; un fallo de red
  // también llega en `error`, por eso se comprueba que traiga `base_datos`.
  const cuerpo =
    data ??
    (typeof error === 'object' && error !== null && 'base_datos' in error
      ? error
      : undefined)

  return (
    <section className="mx-auto max-w-md p-6">
      <h1 className="text-2xl font-bold text-marino">Estado del sistema</h1>
      {isPending ? (
        <p className="mt-4 text-texto-2">Comprobando…</p>
      ) : cuerpo ? (
        <ul className="mt-4 space-y-1">
          <li>API: en línea</li>
          <li
            className={
              cuerpo.base_datos === 'ok' ? 'text-exito' : 'text-peligro'
            }
          >
            Base de datos:{' '}
            {cuerpo.base_datos === 'ok' ? 'en línea' : 'sin conexión'}
          </li>
        </ul>
      ) : (
        <p role="alert" className="mt-4 text-peligro">
          No se pudo conectar con la API.
        </p>
      )}
    </section>
  )
}
