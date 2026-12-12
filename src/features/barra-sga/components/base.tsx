import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import type { Ventana } from '../utils/catalogo'

// Piezas que comparten la barra, los menús y los paneles.

/** Enlace si la ventana tiene pantalla; si no, texto sin enlace (decisión 5). */
export function Destino({
  ventana,
  className,
  alIr,
  children,
}: {
  ventana: Ventana
  className: string
  alIr?: () => void
  children: ReactNode
}) {
  if (!ventana.ruta) return <span className={className}>{children}</span>
  return (
    <Link
      to={ventana.ruta}
      // Sin `includeSearch: false`, `?seccion=` le quita `aria-current`.
      activeOptions={{ exact: true, includeSearch: false }}
      onClick={alIr}
      className={className}
    >
      {children}
    </Link>
  )
}

export const TRAZOS = {
  aplicacion: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  abajo: 'M6 9l6 6 6-6',
  derecha: 'M9 6l6 6-6 6',
  buscar: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-4.5-4.5',
  campana: 'M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0',
  salir: 'M10 4H5v16h5M15 8l4 4-4 4M19 12H9',
  cerrar: 'M6 6l12 12M18 6L6 18',
}

export function Icono({
  d,
  tamano = 18,
  grosor = 1.75,
  className,
}: {
  d: string
  tamano?: number
  grosor?: number
  className?: string
}) {
  return (
    <svg
      width={tamano}
      height={tamano}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={grosor}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d={d} />
    </svg>
  )
}

export const foco =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accion'
export const focoOscuro =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fondo'

// Modal sin desplazar la página de fondo y con la entrada de 0,2 s del lienzo.
export const modal =
  'fixed m-0 p-0 bg-superficie text-texto overscroll-contain backdrop:overflow-hidden backdrop:overscroll-contain motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-top-2 motion-safe:duration-200'
