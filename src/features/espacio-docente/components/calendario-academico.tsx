import { ChipEstado, type TonoEstado } from '@/components/chip-estado'
import { Tarjeta } from '@/components/tarjeta'
import type { components } from '@/lib/api/schema'
import { cn } from '@/lib/utils'
import { textoDia, textoPlazo } from '@/utils/fecha'

type Evento = components['schemas']['EventoDeCalendario']

// El estado va en texto además del color (WCAG 1.4.1); lo calcula el back.
const ESTADOS: Record<Evento['estado'], { tono: TonoEstado; texto: string }> = {
  pasado: { tono: 'borrador', texto: 'Terminado' },
  en_curso: { tono: 'en-curso', texto: 'En curso' },
  proximo: { tono: 'pendiente', texto: 'Próximo' },
}

/** Los eventos del periodo; los pasados, en gris. */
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
            const { tono, texto } = ESTADOS[e.estado]
            return (
              <li
                key={`${e.inicio}-${e.nombre}`}
                className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-atenuado border-t px-4 py-3 first:border-t-0 lg:px-0 lg:py-4"
              >
                <span className="flex min-w-0 flex-col gap-1">
                  <span
                    className={cn(
                      'font-semibold text-15',
                      e.estado === 'pasado' ? 'text-texto-2' : 'text-texto',
                    )}
                  >
                    {e.nombre}
                  </span>
                  <span className="text-13 text-texto-2 max-lg:text-14">
                    {e.inicio === e.fin
                      ? textoDia(e.inicio)
                      : textoPlazo(e.inicio, e.fin)}
                  </span>
                </span>
                <ChipEstado tono={tono}>{texto}</ChipEstado>
              </li>
            )
          })}
        </ol>
      )}
    </Tarjeta>
  )
}
