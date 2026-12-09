import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

const RELOJ = 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2'
const NOTA = 'M6 3h9l3 3v15H6zM9 12h6M9 16h4'
const CHECK = 'M5 12.5l4.5 4.5L19 7.5'

// Los 7 tonos del «Sistema visual» y los 2 de la matrícula (curso elegido y
// prerrequisito pendiente): fondo, texto, borde e icono.
const TONOS = {
  exito: {
    clases: 'border-exito-suave bg-exito-suave text-exito',
    icono: CHECK,
  },
  'en-curso': {
    clases: 'border-dorado-suave bg-dorado-suave text-dorado-texto',
    icono: RELOJ,
  },
  'en-proceso': {
    clases: 'border-borde-campo bg-superficie text-marino-2',
    icono: RELOJ,
  },
  borrador: {
    clases: 'border-atenuado bg-atenuado text-texto-2',
    icono: NOTA,
  },
  pendiente: {
    clases: 'border-atenuado bg-atenuado text-texto-2',
    icono: 'M12 12h.01',
  },
  aviso: {
    clases: 'border-aviso-suave bg-aviso-suave text-aviso',
    icono: 'M12 4l9 16H3zM12 10v4M12 17h.01',
  },
  peligro: {
    clases: 'border-peligro-suave bg-peligro-suave text-peligro',
    icono: 'M6 6l12 12M18 6L6 18',
  },
  elegido: {
    clases: 'border-accion-suave bg-accion-suave text-marino-2',
    icono: CHECK,
  },
  bloqueado: {
    clases: 'border-atenuado bg-atenuado text-texto-2',
    icono: 'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3',
  },
}

export type TonoEstado = keyof typeof TONOS

/** Estado de un documento, siempre con texto e icono; el texto lo pone la pantalla. */
export function ChipEstado({
  tono,
  children,
}: {
  tono: TonoEstado
  children: ReactNode
}) {
  const { clases, icono } = TONOS[tono]
  return (
    <span
      className={cn(
        'inline-flex h-5.5 flex-none items-center gap-1.5 whitespace-nowrap rounded-sm border px-2.5 font-semibold text-13',
        clases,
      )}
    >
      <svg
        width="12"
        height="12"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d={icono} />
      </svg>
      {children}
    </span>
  )
}
