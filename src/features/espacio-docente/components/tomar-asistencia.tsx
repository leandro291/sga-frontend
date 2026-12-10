import { Link, type LinkProps } from '@tanstack/react-router'
import { PIE_ATENUADO, PIE_ENLACE } from '@/components/clases-de-hoy'
import type { components } from '@/lib/api/schema'

type Clase = components['schemas']['ClaseDeHoy']

/**
 * El pie de «Mis clases de hoy». Es un enlace solo si hay una clase «ahora» y
 * existe la pantalla de asistencia (`ruta`); si no, texto atenuado con su motivo.
 */
export function TomarAsistencia({
  clases,
  ruta,
}: {
  clases: Clase[]
  ruta?: LinkProps['to']
}) {
  const ahora = clases.find((c) => c.estado === 'ahora')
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
