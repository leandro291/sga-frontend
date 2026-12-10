import { Tarjeta } from '@/components/tarjeta'
import type { components } from '@/lib/api/schema'
import { diaYMes, textoDia, textoPlazo } from '@/utils/fecha'

type Evento = components['schemas']['EventoDeCalendario']

// El estado va en texto además del color (WCAG 1.4.1); lo calcula el back.
// Los colores por estado son propios: el lienzo solo dibuja dos.
const ESTADOS: Record<Evento['estado'], { bloque: string; texto: string }> = {
  proximo: { bloque: 'bg-marino text-fondo', texto: 'Próximo' },
  en_curso: { bloque: 'bg-accion-suave text-marino-2', texto: 'En curso' },
  pasado: { bloque: 'bg-atenuado text-texto-2', texto: 'Terminado' },
}

/** Los eventos del periodo: bloque día y mes, título y fechas con su estado. */
export function CalendarioAcademico({
  eventos,
  className,
}: {
  eventos: Evento[]
  className?: string
}) {
  return (
    <Tarjeta id="w-cal" titulo="Calendario académico" className={className}>
      {eventos.length === 0 ? (
        <p className="p-4 text-15 text-texto-2 lg:px-8 lg:py-6">
          No hay eventos en el calendario.
        </p>
      ) : (
        <ol className="lg:px-8 lg:py-2">
          {eventos.map((e) => {
            const { bloque, texto } = ESTADOS[e.estado]
            const { dia, mes } = diaYMes(e.inicio)
            return (
              <li
                key={`${e.inicio}-${e.nombre}`}
                className="grid grid-cols-[3rem_minmax(0,1fr)] items-center gap-2.5 border-atenuado border-t px-4 py-2.5 first:border-t-0 lg:grid-cols-[3.25rem_minmax(0,1fr)] lg:gap-3.5 lg:px-0 lg:py-3.5"
              >
                <span
                  className={`flex flex-col items-center rounded-md py-1 lg:py-1.5 ${bloque}`}
                >
                  <span className="font-bold text-17 leading-tight tabular-nums lg:text-20">
                    {dia}
                  </span>
                  <span className="font-semibold text-13">{mes}</span>
                </span>
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className="font-semibold text-14 lg:text-15">
                    {e.nombre}
                  </span>
                  <span className="text-13 text-texto-2 first-letter:uppercase">
                    {e.inicio === e.fin
                      ? textoDia(e.inicio)
                      : textoPlazo(e.inicio, e.fin)}{' '}
                    · {texto}
                  </span>
                </span>
              </li>
            )
          })}
        </ol>
      )}
    </Tarjeta>
  )
}
