import { Link } from '@tanstack/react-router'
import { cn } from '@/lib/utils'
import { INICIO, type Ventana } from '../utils/catalogo'
import { foco, Icono, TRAZOS } from './base'

// Si la fila no cabe, se desplaza en horizontal (sin «+N ventanas»).
export function PestanasVentanas({
  abiertas,
  activa,
  alCerrar,
}: {
  abiertas: Ventana[]
  activa?: Ventana
  alCerrar: (id: string) => void
}) {
  return (
    <nav
      aria-label="Ventanas abiertas"
      className="flex h-11.5 items-end gap-0.5 overflow-x-auto border-borde border-b bg-atenuado px-5.5"
    >
      {abiertas.map((v) => {
        const on = v.id === activa?.id
        return (
          <span
            key={v.id}
            className={cn(
              '-mb-px flex h-10.5 flex-none items-center gap-1.5 rounded-t-lg border-x border-t-3 pr-2.5 pl-6',
              on
                ? 'border-x-borde border-t-resalte bg-superficie'
                : 'border-transparent',
            )}
          >
            <Link
              to={v.ruta}
              // Sin `includeSearch: false`, `?seccion=` le quita `aria-current`.
              activeOptions={{ exact: true, includeSearch: false }}
              className={cn(
                foco,
                'flex h-9.5 items-center gap-2.5 whitespace-nowrap pr-2.5 text-15',
                on ? 'font-semibold text-texto' : 'font-medium text-texto-2',
              )}
            >
              {v.id === INICIO.id && <Icono d={INICIO.icono} tamano={16} />}
              {v.titulo}
            </Link>
            {v.id !== INICIO.id && (
              <button
                type="button"
                aria-label={`Cerrar ${v.titulo}`}
                onClick={() => alCerrar(v.id)}
                className={cn(
                  foco,
                  'flex size-6 items-center justify-center rounded-sm text-texto-2',
                )}
              >
                <Icono d={TRAZOS.cerrar} tamano={12} grosor={2.5} />
              </button>
            )}
          </span>
        )
      })}
    </nav>
  )
}
