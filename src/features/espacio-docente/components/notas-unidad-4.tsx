import { Link } from '@tanstack/react-router'
import { DIAS_LARGOS } from '@/components/horario-semanal'
import { Tarjeta } from '@/components/tarjeta'
import type { components } from '@/lib/api/schema'
import { PLAZO_NOTAS } from '../utils/contenido'
import type { RutasDocente } from './mis-secciones'

type Seccion = components['schemas']['SeccionDelDocente']

// «Martes y miércoles», «Jueves»: los días distintos de sus bloques, en orden.
function textoDias(bloques: Seccion['bloques']) {
  const dias = [...new Set(bloques.map((b) => b.dia))].map((d) =>
    DIAS_LARGOS[d - 1].toLowerCase(),
  )
  const texto = dias.join(', ').replace(/, ([^,]*)$/, ' y $1')
  return texto.charAt(0).toUpperCase() + texto.slice(1)
}

/**
 * Las secciones como filas hacia el registro de notas (solo celular). Sin la ruta
 * de notas, la fila sale atenuada y sin enlace.
 */
export function NotasUnidad4({
  secciones,
  rutas,
  className,
}: {
  secciones: Seccion[]
  rutas: RutasDocente
  className?: string
}) {
  return (
    <Tarjeta
      id="w-notas"
      titulo="Notas de la Unidad 4"
      className={className}
      extra={<span className="text-13 text-texto-2">{PLAZO_NOTAS}</span>}
    >
      {secciones.length === 0 ? (
        <p className="p-4 text-15 text-texto-2">
          No tienes secciones este periodo.
        </p>
      ) : (
        <ul>
          {secciones.map((s) => {
            const contenido = (
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="font-semibold text-14">
                  {s.curso_codigo} {s.curso_nombre} · {s.seccion}
                </span>
                <span className="text-13 text-texto-2 tabular-nums">
                  {[textoDias(s.bloques), s.bloques[0]?.aula]
                    .filter(Boolean)
                    .join(' · ')}
                </span>
              </span>
            )
            return (
              <li
                key={s.id}
                className="border-atenuado border-t first:border-t-0"
              >
                {rutas.notas ? (
                  <Link
                    to={rutas.notas}
                    className="flex min-h-14 items-center gap-3 px-4 py-2 text-texto focus-visible:-outline-offset-2 focus-visible:outline-2 focus-visible:outline-accion"
                  >
                    {contenido}
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                      className="stroke-accion"
                    >
                      <path d="M9 6l6 6-6 6" />
                    </svg>
                  </Link>
                ) : (
                  <p className="flex min-h-14 items-center gap-3 px-4 py-2 text-texto-2">
                    {contenido}
                    <span className="sr-only">(disponible pronto)</span>
                  </p>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </Tarjeta>
  )
}
