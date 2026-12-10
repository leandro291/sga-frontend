import { Link, type LinkProps } from '@tanstack/react-router'
import { PIE_ATENUADO, PIE_ENLACE } from '@/components/clases-de-hoy'
import type { components } from '@/lib/api/schema'

type Clase = components['schemas']['ClaseDeHoy']

// Botón blanco de «Tu clase de ahora» (celular). El foco es claro: el fondo es marino.
const BOTON =
  'flex min-h-12 items-center justify-center rounded-md px-4 font-semibold text-15'
const BOTON_ENLACE = `${BOTON} bg-superficie text-marino focus-visible:outline-2 focus-visible:outline-fondo focus-visible:outline-offset-2`
const BOTON_ATENUADO = `${BOTON} bg-atenuado text-texto-2`

/**
 * «Tomar asistencia de la clase de ahora». Es un enlace solo si hay una clase
 * «ahora» y existe la pantalla de asistencia (`ruta`); si no, texto atenuado con
 * su motivo. `pie` (escritorio) es el pie de «Mis clases de hoy»; `boton`, el de
 * «Tu clase de ahora» en el celular.
 */
export function TomarAsistencia({
  clases,
  ruta,
  variante = 'pie',
}: {
  clases: Clase[]
  ruta?: LinkProps['to']
  variante?: 'pie' | 'boton'
}) {
  const ahora = clases.find((c) => c.estado === 'ahora')

  if (variante === 'boton')
    return ahora && ruta ? (
      <Link to={ruta} className={BOTON_ENLACE}>
        Tomar asistencia
      </Link>
    ) : (
      <p className={BOTON_ATENUADO}>
        Tomar asistencia ·{' '}
        {ahora ? 'Disponible pronto' : 'No hay una clase en curso'}
      </p>
    )

  const titulo = 'Tomar asistencia de la clase de ahora'
  const clase = ahora && `${ahora.curso} · ${ahora.seccion}`
  if (ahora && ruta)
    return (
      <Link to={ruta} className={PIE_ENLACE}>
        <span className="flex flex-col">
          {titulo}
          <span className="font-normal text-13 text-texto-2">{clase}</span>
        </span>
      </Link>
    )
  return (
    <p className={PIE_ATENUADO}>
      <span className="flex flex-col">
        {titulo}
        <span className="font-normal text-13">
          {clase ? `${clase} · Disponible pronto` : 'No hay una clase en curso'}
        </span>
      </span>
    </p>
  )
}
