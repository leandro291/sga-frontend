import { type ComponentProps, type ReactNode, useEffect, useRef } from 'react'

// Lo común de las pantallas de ingreso (muestras/lienzo/ingresar.html y acceso.html).

const foco =
  'focus-visible:outline-2 focus-visible:outline-accion focus-visible:outline-offset-2 disabled:opacity-60'
export const BOTON = `h-12 rounded-md bg-accion font-semibold text-16 text-superficie ${foco}`
export const BOTON_BORDE = `h-12 rounded-md border border-borde-campo font-semibold text-16 ${foco}`
export const ENLACE = `inline-flex min-h-12 items-center justify-center font-semibold text-15 text-accion ${foco}`

/** `ocupado` deshabilita de una vez todo lo que hay dentro. */
export function Tarjeta({
  titulo,
  ocupado = false,
  ref,
  children,
}: {
  titulo: string
  ocupado?: boolean
  ref?: ComponentProps<'div'>['ref']
  children: ReactNode
}) {
  return (
    <div
      ref={ref}
      className="flex w-full max-w-100 flex-col gap-4 rounded-xl bg-superficie px-5 py-6 shadow-2xl lg:px-9 lg:py-8"
    >
      <h2 className="font-bold text-22 text-marino lg:text-28">{titulo}</h2>
      <fieldset disabled={ocupado} className="flex min-w-0 flex-col gap-4">
        {children}
      </fieldset>
    </div>
  )
}

export function Campo({
  etiqueta,
  extra,
  className = '',
  ...props
}: ComponentProps<'input'> & {
  etiqueta: string
  name: string
  extra?: ReactNode
}) {
  const id = `ingreso-${props.name}`
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="font-semibold text-15">
        {etiqueta}
      </label>
      <div className="relative">
        <input
          id={id}
          className={`h-12 w-full rounded-md border border-borde-campo px-3 text-16 aria-invalid:border-peligro ${foco} ${className}`}
          {...props}
        />
        {extra}
      </div>
    </div>
  )
}

/** Atributos que ligan un campo con su error. */
export const ligado = (mal: boolean, idError: string) => ({
  'aria-invalid': mal,
  'aria-describedby': mal ? idError : undefined,
})

export function MensajeError({
  id,
  children,
}: {
  id?: string
  children: string
}) {
  if (!children) return null
  return (
    <p
      id={id}
      role="alert"
      className="flex items-start gap-2 font-medium text-14 text-peligro"
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="mt-0.5 flex-none"
      >
        <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 8v5M12 16h.01" />
      </svg>
      {children}
    </p>
  )
}

/**
 * Cuando `cuando` cambia a algo cierto, enfoca el campo con error o el primero.
 * Hace falta porque el foco se pierde al deshabilitar y al cambiar de pantalla.
 */
export function useFoco(cuando: unknown) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!cuando) return
    const caja = ref.current
    const campo =
      caja?.querySelector<HTMLElement>('[aria-invalid="true"]') ??
      caja?.querySelector<HTMLElement>('input:not([hidden])')
    campo?.focus()
  }, [cuando])
  return ref
}
