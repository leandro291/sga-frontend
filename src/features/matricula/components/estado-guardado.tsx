import type { useGuardarBorrador } from '../api/use-matricula'

/**
 * Estado del autoguardado: «Guardando…», «✓ Cambios guardados» o «No se pudo
 * guardar»; vacío antes del primer cambio. La región va siempre montada para
 * que el lector de pantalla anuncie el texto cuando cambia. `sobreMarino` es
 * para la banda oscura.
 */
export function EstadoGuardado({
  guardar,
  sobreMarino = false,
}: {
  guardar: ReturnType<typeof useGuardarBorrador>
  sobreMarino?: boolean
}) {
  return (
    <span
      aria-live="polite"
      className={`min-h-5 text-14 tabular-nums ${
        sobreMarino ? 'text-sobre-marino-tenue' : 'text-texto-2'
      }`}
    >
      {guardar.isPending ? (
        'Guardando…'
      ) : guardar.isError ? (
        <span
          className={`font-semibold ${sobreMarino ? 'text-fondo' : 'text-peligro'}`}
        >
          No se pudo guardar
        </span>
      ) : guardar.isSuccess ? (
        <>
          <span aria-hidden="true">✓ </span>Cambios guardados
        </>
      ) : null}
    </span>
  )
}
