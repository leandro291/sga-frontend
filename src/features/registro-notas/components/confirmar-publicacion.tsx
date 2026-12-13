import { useEffect, useId, useRef } from 'react'
import { ENTRADA_CONFIRMACION } from '@/utils/estilos'

const BOTON =
  'h-12 rounded-lg px-5.5 font-semibold text-15 focus-visible:outline-2 focus-visible:outline-accion focus-visible:outline-offset-2 lg:h-11'

/** Confirma la publicación de una unidad: no se puede deshacer desde la app. */
export function ConfirmarPublicacion({
  unidad,
  alumnos,
  faltantes,
  abierto,
  alCerrar,
  alConfirmar,
}: {
  unidad: number
  alumnos: number
  /** Celdas sin nota de la unidad: quedan en blanco y cuentan 0. */
  faltantes: number
  abierto: boolean
  /** Con «Cancelar», Escape o después de confirmar. */
  alCerrar: () => void
  alConfirmar: () => void
}) {
  const id = useId()
  const dialogo = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = dialogo.current
    if (!d) return
    if (abierto && !d.open) d.showModal()
    if (!abierto && d.open) d.close()
  }, [abierto])

  return (
    <dialog
      ref={dialogo}
      onClose={alCerrar}
      aria-labelledby={`${id}-t`}
      aria-describedby={`${id}-d`}
      className={`m-0 max-h-[92dvh] w-full max-w-none overscroll-contain rounded-t-2xl bg-superficie p-0 text-texto shadow-2xl backdrop:overflow-hidden backdrop:overscroll-contain backdrop:bg-texto/50 max-lg:mt-auto lg:m-auto lg:w-120 lg:max-w-[calc(100%-4rem)] lg:rounded-xl ${ENTRADA_CONFIRMACION}`}
    >
      <div className="px-4 pt-5 lg:px-7 lg:pt-7">
        <h2 id={`${id}-t`} className="font-bold text-18 text-marino lg:text-20">
          Publicar la Unidad {unidad}
        </h2>
        <div id={`${id}-d`} className="mt-2 text-14 text-texto-2 lg:text-15">
          <p>
            {alumnos === 1
              ? 'Tu alumno verá estas notas'
              : `Tus ${alumnos} alumnos verán estas notas`}{' '}
            y no podrás cambiarlas.
          </p>
          {faltantes > 0 && (
            <p className="mt-2 font-semibold text-texto">
              {faltantes === 1
                ? 'Falta 1 nota; quedará en blanco y contará 0.'
                : `Faltan ${faltantes} notas; quedarán en blanco y contarán 0.`}
            </p>
          )}
        </div>
      </div>
      {/* Cancelar va primero en el DOM: al abrir, el foco empieza en la acción segura. */}
      <div className="flex gap-2.5 p-4 max-lg:flex-col-reverse lg:justify-end lg:p-7">
        <button
          type="button"
          onClick={alCerrar}
          className={`${BOTON} border border-borde-campo bg-superficie`}
        >
          Cancelar
        </button>
        <button
          type="button"
          onClick={alConfirmar}
          className={`${BOTON} bg-accion text-superficie`}
        >
          Publicar
        </button>
      </div>
    </dialog>
  )
}
