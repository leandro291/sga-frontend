import { Link } from '@tanstack/react-router'
import type { components } from '@/lib/api/schema'
import { cn } from '@/lib/utils'
import { textoDiaCorto } from '@/utils/fecha'
import { Tarjeta } from './tarjeta'

type Inicio = components['schemas']['InicioEstudiante']

const TIPOS = { T: 'Teoría', P: 'Práctica', L: 'Laboratorio' }

// `inicio` y `fin` llegan como «09:40:00»; `hora`, con microsegundos.
const hhmm = (hora: string) => hora.slice(0, 5)

/**
 * Las clases del día con el estado que calculó el back: el front no lee su
 * reloj. El estado va también en texto («terminada», «Ahora · termina a las…»).
 */
export function ClasesDeHoy({
  fecha,
  hora,
  clases,
  className,
}: Pick<Inicio, 'fecha' | 'hora' | 'clases'> & { className?: string }) {
  return (
    <Tarjeta
      id="w-hoy"
      titulo="Mis clases de hoy"
      className={className}
      extra={
        <span className="text-13 text-texto-2 tabular-nums">
          {textoDiaCorto(fecha)} · {hhmm(hora)}
        </span>
      }
    >
      {clases.length === 0 ? (
        <p className="p-4 text-15 text-texto-2 lg:px-8 lg:py-6">
          No tienes clases hoy.
        </p>
      ) : (
        <ol className="lg:px-8 lg:py-2">
          {clases.map((c) => {
            const ahora = c.estado === 'ahora'
            const terminada = c.estado === 'terminada'
            return (
              <li
                key={`${c.inicio}-${c.curso}`}
                className={cn(
                  'flex gap-3 border-atenuado border-t px-4 py-3 first:border-t-0 lg:gap-4 lg:px-0 lg:py-4',
                  ahora && 'max-lg:bg-dorado-suave',
                )}
              >
                <span
                  className={cn(
                    'flex w-13 flex-none flex-col font-semibold text-15 tabular-nums',
                    terminada ? 'text-texto-2' : 'text-texto',
                  )}
                >
                  {hhmm(c.inicio)}
                  <span className="font-normal text-texto-2">
                    {hhmm(c.fin)}
                  </span>
                </span>
                <span className="flex min-w-0 flex-col gap-1">
                  <span
                    className={cn(
                      'flex items-center gap-2 font-semibold text-15',
                      terminada ? 'text-texto-2' : 'text-texto',
                    )}
                  >
                    {ahora && (
                      <span
                        aria-hidden="true"
                        className="size-2 flex-none rounded-full bg-resalte ring-2 ring-marino"
                      />
                    )}
                    {c.curso}
                  </span>
                  <span className="text-13 text-texto-2 tabular-nums max-lg:text-14">
                    ({c.tipo}) {TIPOS[c.tipo]} · {c.aula} ·{' '}
                    {c.grupo ?? c.seccion}
                    {terminada && ' · terminada'}
                  </span>
                  {ahora && (
                    <span className="inline-flex h-5.5 items-center self-start rounded-sm bg-resalte px-3 font-semibold text-13 text-marino">
                      Ahora · termina a las {hhmm(c.fin)}
                    </span>
                  )}
                </span>
              </li>
            )
          })}
        </ol>
      )}
      {/* El foco va por dentro: la tarjeta recorta lo que sale de su borde. */}
      <Link
        to="/horario"
        className="flex min-h-14 items-center border-borde border-t px-4 font-semibold text-15 text-accion hover:text-marino-2 focus-visible:-outline-offset-2 focus-visible:outline-2 focus-visible:outline-accion lg:min-h-13 lg:px-8"
      >
        Ver programación horaria
      </Link>
    </Tarjeta>
  )
}
