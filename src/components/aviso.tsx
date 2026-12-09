import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { IconoTono, type Tono } from './icono-tono'

const BORDES: Record<Tono, string> = {
  exito: 'border-t-exito',
  peligro: 'border-t-peligro',
}

/**
 * Región viva de los avisos: va siempre montada (aunque esté vacía) para que
 * el lector de pantalla anuncie lo que entra. Fija arriba a la derecha en
 * escritorio y a todo el ancho en el celular.
 */
export function Avisos({ children }: { children?: ReactNode }) {
  return (
    <section
      aria-label="Avisos"
      aria-live="polite"
      className="fixed inset-x-4 top-32 z-40 flex flex-col gap-3 lg:top-40.5 lg:right-6 lg:left-auto lg:w-95"
    >
      {children}
    </section>
  )
}

/** Aviso persistente: no se cierra solo ni toma el foco. */
export function Aviso({
  tono,
  titulo,
  detalle,
  accion,
  alCerrar,
}: {
  tono: Tono
  titulo: string
  detalle?: ReactNode
  accion?: ReactNode
  alCerrar: () => void
}) {
  return (
    <div
      role={tono === 'peligro' ? 'alert' : undefined}
      className={cn(
        'flex items-start gap-3 rounded-lg border border-borde border-t-3 bg-superficie py-3 pr-1 pl-4 shadow-marino/20 shadow-xl lg:gap-4 lg:py-4.5 lg:pr-2 lg:pl-5.5',
        BORDES[tono],
      )}
    >
      <IconoTono tono={tono} className="size-6.5 lg:size-7" />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5 pt-1 text-15 lg:gap-2">
        <p className="font-semibold">{titulo}</p>
        {detalle && <div className="text-texto-2">{detalle}</div>}
        {accion && <div className="mt-1">{accion}</div>}
      </div>
      <button
        type="button"
        aria-label="Cerrar aviso"
        onClick={alCerrar}
        className="-mt-2 flex size-11 flex-none items-center justify-center rounded-md text-texto-2 focus-visible:outline-2 focus-visible:outline-accion focus-visible:outline-offset-2 lg:mt-0"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
    </div>
  )
}
