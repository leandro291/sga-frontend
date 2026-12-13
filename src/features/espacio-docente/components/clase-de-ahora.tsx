import type { LinkProps } from '@tanstack/react-router'
import { hhmm, TIPOS } from '@/components/clases-de-hoy'
import type { components } from '@/lib/api/schema'
import { cn } from '@/lib/utils'
import { TomarAsistencia } from './tomar-asistencia'

type Clase = components['schemas']['ClaseDeHoy']
type Seccion = components['schemas']['SeccionDelDocente']

/**
 * «Tu clase de ahora» (solo celular): tarjeta marino con la clase en curso y el
 * botón de asistencia. Sin una clase «ahora» no se pinta. `secciones` da el
 * código del curso, que la clase no trae.
 */
export function ClaseDeAhora({
  clases,
  secciones,
  ruta,
  className,
}: {
  clases: Clase[]
  secciones: Seccion[]
  ruta?: LinkProps['to']
  className?: string
}) {
  const c = clases.find((x) => x.estado === 'ahora')
  if (!c) return null
  const codigo = secciones.find(
    (s) => s.curso_nombre === c.curso && s.seccion === c.seccion,
  )?.curso_codigo
  return (
    <section
      aria-labelledby="w-ahora"
      className={cn(
        'flex flex-col gap-3 rounded-lg bg-marino p-4 text-fondo',
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <h2
          id="w-ahora"
          className="font-semibold text-13 text-sobre-marino-tenue uppercase tracking-wider"
        >
          Tu clase de ahora
        </h2>
        <span className="inline-flex h-5.5 items-center rounded-sm bg-resalte px-2 font-semibold text-13 text-marino">
          Hasta las {hhmm(c.fin)}
        </span>
      </div>
      <div className="flex flex-col gap-1">
        <span className="font-bold text-18">
          {codigo && `${codigo} `}
          {c.curso} · {c.seccion}
        </span>
        <span className="text-14 tabular-nums">
          ({c.tipo}) {TIPOS[c.tipo]} · {hhmm(c.inicio)} a {hhmm(c.fin)} ·{' '}
          {c.aula}
        </span>
      </div>
      <TomarAsistencia clases={clases} ruta={ruta} variante="boton" />
    </section>
  )
}
