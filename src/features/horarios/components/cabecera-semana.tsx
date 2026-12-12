import { foco } from '@/utils/estilos'
import { textoPlazo } from '@/utils/fecha'

const VISTAS = { semana: 'Semana', lista: 'Lista' }
export type Vista = keyof typeof VISTAS

/** Escritorio: «Semana» / «Lista» y el rango de la semana, con el año. */
export function CabeceraSemana({
  vista,
  alCambiar,
  desde,
  hasta,
}: {
  vista: Vista
  alCambiar: (vista: Vista) => void
  desde: string
  hasta: string
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-7 gap-y-4 border-borde border-b px-5.5 py-4 max-lg:hidden">
      <fieldset aria-label="Vista" className="flex rounded-lg bg-atenuado p-1">
        {(['semana', 'lista'] as const).map((v) => (
          <button
            key={v}
            type="button"
            aria-pressed={vista === v}
            onClick={() => alCambiar(v)}
            className={`h-11 cursor-pointer rounded-md px-4.5 font-semibold text-15 ${foco} ${vista === v ? 'bg-superficie text-marino' : 'text-texto-2'}`}
          >
            {VISTAS[v]}
          </button>
        ))}
      </fieldset>
      <p className="text-15 text-texto-2">
        Semana del {textoPlazo(desde, hasta)}
      </p>
    </div>
  )
}
