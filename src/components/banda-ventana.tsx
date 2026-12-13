import { Link, type LinkProps } from '@tanstack/react-router'
import type { ComponentProps, ReactNode } from 'react'
import { ChipEstado, type TonoEstado } from './chip-estado'

// Banda (escritorio) y barra de título (celular) de una ventana; cada
// pantalla las monta bajo la barra SGA. Se ocultan con clases en el corte `lg`.
// Es la única fuente de la tira marino: la banda mide 60 px con o sin botones
// (botón de 40 px) y las pantallas no escriben clases dentro de ella.

type Estado = { tono: TonoEstado; texto: string }
type Variante = 'contorno' | 'resalte'

// `text-[0.9375rem]` y no `text-15`: `cn` toma `text-15` por un color y lo descarta junto a `text-fondo`
// (`ImprimirConstancia` mezcla estas clases con las suyas), y el botón quedaba en 16 px.
const BASE_BOTON =
  'flex h-10 min-h-0 cursor-pointer items-center justify-center rounded-lg border px-4.5 font-semibold text-[0.9375rem] focus-visible:outline-2 focus-visible:outline-fondo focus-visible:outline-offset-2 aria-disabled:cursor-progress'
const VARIANTES: Record<Variante, string> = {
  contorno:
    'border-sobre-marino-tenue text-fondo hover:bg-fondo/10 hover:text-fondo aria-disabled:text-sobre-marino-tenue',
  resalte: 'border-resalte bg-resalte text-marino',
}

/** Clases del botón de banda, para quien pinta su propio botón (`ImprimirConstancia`). */
export function clasesBotonBanda(variante: Variante = 'contorno') {
  return `${BASE_BOTON} ${VARIANTES[variante]}`
}

const focoOscuro =
  'focus-visible:outline-2 focus-visible:outline-fondo focus-visible:outline-offset-2'

/** Botón de la banda. `resalte` es la acción principal; `aria-disabled` lo atenúa sin quitarle el foco. */
export function BotonBanda({
  variante,
  ...props
}: Omit<ComponentProps<'button'>, 'className'> & { variante?: Variante }) {
  return (
    <button type="button" className={clasesBotonBanda(variante)} {...props} />
  )
}

/** Enlace con el aspecto de `BotonBanda`. */
export function EnlaceBanda({
  variante,
  ...props
}: Omit<ComponentProps<typeof Link>, 'className'> & { variante?: Variante }) {
  return <Link className={clasesBotonBanda(variante)} {...props} />
}

/** Texto de apoyo de la banda; `dato` es una cifra en negrita tras el texto. */
export function TextoBanda({
  id,
  dato,
  children,
}: {
  id?: string
  dato?: string
  children: ReactNode
}) {
  return (
    <span id={id} className="text-15 text-sobre-marino-tenue">
      {children}
      {dato !== undefined && (
        <>
          {' '}
          <b className="ml-2 text-17 text-fondo tabular-nums">{dato}</b>
        </>
      )}
    </span>
  )
}

/** Escritorio: carpeta, «título · contexto», estado y las acciones de la pantalla como hijos. */
export function BandaVentana({
  carpeta,
  titulo,
  contexto,
  estado,
  children,
}: {
  carpeta: 'Gestión Educativa' | 'Carga académica'
  titulo: string
  contexto?: string
  estado?: Estado
  children?: ReactNode
}) {
  return (
    <div className="flex min-h-15 flex-wrap items-center justify-between gap-4 bg-marino px-8 py-2.5 text-fondo max-lg:hidden">
      <div className="flex flex-wrap items-center gap-4">
        <span className="text-13 text-sobre-marino-tenue">{carpeta}</span>
        <h1 className="font-semibold text-20">
          {contexto ? `${titulo} · ${contexto}` : titulo}
        </h1>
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
  pie,
}: {
  titulo: string
  volver?: LinkProps['to']
  volverEtiqueta?: string
  detalle?: string
  derecha?: string
  estado?: Estado
  accion?: { texto: string; alPulsar: () => void; desactivada?: boolean }
  pie?: ReactNode
}) {
  return (
    <div className="bg-marino text-fondo lg:hidden">
      <div className="flex h-14 items-center gap-2 pr-4 pl-1">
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
      {pie && <div className="px-4 pb-3">{pie}</div>}
    </div>
  )
}
