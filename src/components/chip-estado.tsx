import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

const RELOJ = 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2'
const NOTA = 'M6 3h9l3 3v15H6zM9 12h6M9 16h4'

// Los tonos del «Sistema visual»: fondo, texto, borde e icono.
// `programada` es la de «Registro de Asistencia»: borde punteado.
const TONOS = {
  exito: {
    clases: 'border-exito-suave bg-exito-suave text-exito',
    icono: 'M5 12.5l4.5 4.5L19 7.5',
  },
  'en-curso': {
    clases: 'border-dorado-suave bg-dorado-suave text-dorado-texto',
    icono: RELOJ,
  },
  'en-proceso': {
    clases: 'border-borde-campo bg-superficie text-marino-2',
    icono: RELOJ,
  },
  // Curso del plan que ya se puede llevar (flecha): el «Habilitado» de Plan Académico.
  habilitado: {
    clases: 'border-accion-suave bg-accion-suave text-marino-2',
    icono: 'M5 12h14M13 6l6 6-6 6',
  },
  borrador: {
    clases: 'border-atenuado bg-atenuado text-texto-2',
    icono: NOTA,
  },
  pendiente: {
    clases: 'border-atenuado bg-atenuado text-texto-2',
    icono: 'M12 12h.01',
  },
  programada: {
    clases: 'border-borde-campo border-dashed bg-superficie text-texto-2',
    icono: RELOJ,
  },
  aviso: {
    clases: 'border-aviso-suave bg-aviso-suave text-aviso',
    icono: 'M12 4l9 16H3zM12 10v4M12 17h.01',
  },
  peligro: {
    clases: 'border-peligro-suave bg-peligro-suave text-peligro',
    icono: 'M6 6l12 12M18 6L6 18',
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
