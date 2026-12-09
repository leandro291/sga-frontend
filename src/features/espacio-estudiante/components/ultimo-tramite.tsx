import { ChipEstado } from '@/components/chip-estado'
import { cn } from '@/lib/utils'
import { TRAMITE } from '../utils/contenido'
import { Tarjeta } from './tarjeta'

/**
 * Último trámite, texto fijo. Los pasos van en línea en el celular y en columna
 * en escritorio; el pendiente dice «pendiente», además de su color.
 */
export function UltimoTramite({ className }: { className?: string }) {
  const { pasos } = TRAMITE
  return (
    <Tarjeta
      id="w-tra"
      titulo="Mi último trámite"
      className={className}
      extra={<ChipEstado tono="en-proceso">En proceso</ChipEstado>}
    >
      <div className="flex flex-col gap-3 p-4 lg:gap-4 lg:p-6">
        <p className="flex flex-col gap-1 lg:gap-0.5">
          <span className="font-semibold text-15">{TRAMITE.titulo}</span>
          <span className="text-14 text-texto-2 tabular-nums lg:text-13">
            {TRAMITE.detalle}
          </span>
        </p>
        <ol className="grid grid-cols-4 lg:flex lg:flex-col">
          {pasos.map((p, n) => {
            const hecho = !!p.fecha
            const sigueHecho = !!pasos[n + 1]?.fecha
            const ultimo = n === pasos.length - 1
            return (
              <li
                key={p.paso}
                className="flex flex-col gap-1 lg:grid lg:grid-cols-[1.375rem_minmax(0,1fr)] lg:gap-x-4 lg:gap-y-0"
              >
                <span className="flex items-center lg:flex-col">
                  <span
                    className={cn(
                      'flex size-5 flex-none items-center justify-center rounded-full border-2 text-fondo lg:size-5.5',
                      hecho
                        ? 'border-marino bg-marino'
                        : 'border-borde-campo bg-superficie',
                    )}
                  >
                    {hecho && (
                      <svg
                        width="12"
                        height="12"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M5 12.5l4.5 4.5L19 7.5" />
                      </svg>
                    )}
                  </span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      'h-0.5 flex-1 lg:min-h-4 lg:w-0.5',
                      ultimo && 'max-lg:opacity-0 lg:hidden',
                      sigueHecho ? 'bg-marino' : 'bg-borde',
                    )}
                  />
                </span>
                <span className="flex flex-col text-14 lg:flex-row lg:justify-between lg:gap-3 lg:pb-4 lg:text-15">
                  <span
                    className={cn(
                      'font-semibold',
                      hecho ? 'text-texto' : 'text-texto-2',
                    )}
                  >
                    {hecho && <span className="sr-only">Hecho: </span>}
                    {p.paso}
                  </span>
                  <span className="text-texto-2 tabular-nums">
                    {hecho ? p.fecha : 'pendiente'}
                    {p.hora && (
                      <span className="max-lg:hidden"> · {p.hora}</span>
                    )}
                  </span>
                </span>
              </li>
            )
          })}
        </ol>
      </div>
    </Tarjeta>
  )
}
