import { Link, type LinkProps } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { ChipEstado, type TonoEstado } from './chip-estado'

// Banda (escritorio) y barra de título (celular) de una ventana; cada
// pantalla las monta bajo la barra SGA. Se ocultan con clases en el corte `lg`.

type Estado = { tono: TonoEstado; texto: string }

const focoOscuro =
  'focus-visible:outline-2 focus-visible:outline-fondo focus-visible:outline-offset-2'

/** Escritorio: carpeta, título, estado y las acciones de la pantalla como hijos. */
export function BandaVentana({
  carpeta,
  titulo,
  estado,
  children,
}: {
  carpeta: string
  titulo: string
  estado?: Estado
  children?: ReactNode
}) {
  return (
    <div className="flex min-h-15 flex-wrap items-center justify-between gap-4 bg-marino px-8 py-2.5 text-fondo max-lg:hidden">
      <div className="flex flex-wrap items-center gap-4">
        <span className="text-13 text-sobre-marino-tenue">{carpeta}</span>
        <h1 className="font-semibold text-20">{titulo}</h1>
        {estado && <ChipEstado tono={estado.tono}>{estado.texto}</ChipEstado>}
      </div>
      {children && (
        <div className="flex flex-wrap items-center gap-2.5">{children}</div>
      )}
    </div>
  )
}

/** Celular: «Volver», título y, a la derecha, un dato, el estado o una acción. */
export function BarraTitulo({
  titulo,
  volver = '/',
  volverEtiqueta = 'Volver al espacio de trabajo',
  detalle,
  derecha,
  estado,
  accion,
}: {
  titulo: string
  volver?: LinkProps['to']
  volverEtiqueta?: string
  detalle?: string
  derecha?: string
  estado?: Estado
  accion?: { texto: string; alPulsar: () => void; desactivada?: boolean }
}) {
  return (
    <div className="flex h-14 items-center gap-2 bg-marino pr-4 pl-1 text-fondo lg:hidden">
      <Link
        to={volver}
        aria-label={volverEtiqueta}
        className={`flex size-11 flex-none items-center justify-center rounded-md ${focoOscuro}`}
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M15 6l-6 6 6 6" />
        </svg>
      </Link>
      <div className="flex min-w-0 flex-1 flex-col justify-center">
        <h1 className="truncate font-bold text-18 leading-6">{titulo}</h1>
        {detalle && (
          <p className="truncate text-15 text-sobre-marino-tenue leading-4.5">
            {detalle}
          </p>
        )}
      </div>
      {derecha && (
        <span className="flex-none font-semibold text-15 text-sobre-marino-tenue tabular-nums">
          {derecha}
        </span>
      )}
      {estado && <ChipEstado tono={estado.tono}>{estado.texto}</ChipEstado>}
      {accion && (
        <button
          type="button"
          onClick={accion.alPulsar}
          disabled={accion.desactivada}
          className={`min-h-11 flex-none rounded-md px-2 font-semibold text-15 text-fondo disabled:text-sobre-marino-tenue ${focoOscuro}`}
        >
          {accion.texto}
        </button>
      )}
    </div>
  )
}
