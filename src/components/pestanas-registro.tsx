import { Link, type LinkProps } from '@tanstack/react-router'
import { cn } from '@/lib/utils'
import { foco } from '@/utils/estilos'

type Ruta = LinkProps['to']

const BASE = 'flex h-11.5 items-center justify-center border-b-3 text-15'

/**
 * Celular: pestañas «Calificaciones» y «Asistencia» del estudiante. Son dos rutas (en
 * escritorio son dos ventanas): la de la URL actual lleva `aria-current` (lo pone el
 * enlace); una sin ruta todavía queda atenuada y sin enlace.
 */
export function PestanasRegistro({
  calificaciones,
  asistencia,
}: {
  calificaciones?: Ruta
  asistencia?: Ruta
}) {
  const pestanas = [
    { texto: 'Calificaciones', ruta: calificaciones },
    { texto: 'Asistencia', ruta: asistencia },
  ]
  return (
    <nav
      aria-label="Calificaciones y asistencia"
      className="grid grid-cols-2 border-borde border-b bg-superficie lg:hidden print:hidden"
    >
      {pestanas.map(({ texto, ruta }) =>
        ruta ? (
          <Link
            key={texto}
            to={ruta}
            // Sin `includeSearch: false`, `?curso=` le quitaría `aria-current`.
            activeOptions={{ exact: true, includeSearch: false }}
            activeProps={{
              className: 'border-resalte font-semibold text-marino',
            }}
            inactiveProps={{
              className: 'border-transparent font-medium text-texto-2',
            }}
            className={cn(BASE, foco)}
          >
            {texto}
          </Link>
        ) : (
          <span
            key={texto}
            aria-disabled="true"
            className={cn(
              BASE,
              'border-transparent font-medium text-texto-2 opacity-60',
            )}
          >
            {texto}
          </span>
        ),
      )}
    </nav>
  )
}
