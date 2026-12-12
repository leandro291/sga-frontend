import type { components } from '@/lib/api/schema'
import {
  anioDe,
  aniosDe,
  ciclo,
  detalle,
  detalleCorto,
  enPodio,
  ordinal,
} from '../utils/formato'

type Periodo = components['schemas']['PeriodoMerito']

// Sin `cn`: un `text-15` le quitaría el color al `text-*`.
const FOCO =
  'focus-visible:outline-2 focus-visible:outline-accion focus-visible:outline-offset-2'

// Medalla del podio (escritorio): 1.º dorado, 2.º plata y 3.º bronce, con el puesto en un círculo marino.
const MEDALLA: Record<number, string> = {
  1: 'bg-dorado',
  2: 'bg-sobre-marino-tenue',
  3: 'bg-dorado-texto',
}

function Flecha({
  etiqueta,
  trazo,
  desactivada,
  alPulsar,
}: {
  etiqueta: string
  trazo: string
  desactivada: boolean
  alPulsar: () => void
}) {
  return (
    <button
      type="button"
      aria-label={etiqueta}
      disabled={desactivada}
      onClick={alPulsar}
      className={`flex size-11 flex-none items-center justify-center rounded-md text-accion disabled:text-borde-campo lg:h-13 ${FOCO}`}
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d={trazo} />
      </svg>
    </button>
  )
}

/** Año con flechas y, debajo o al lado, los periodos de ese año como botones `aria-pressed`. */
export function SelectorPeriodo({
  periodos,
  elegido,
  alElegir,
}: {
  periodos: Periodo[]
  elegido: Periodo
  alElegir: (periodo: string) => void
}) {
  const anios = aniosDe(periodos)
  const anio = anioDe(elegido.periodo)
  const i = anios.indexOf(anio)
  // Una flecha lleva al primer periodo (el más nuevo) del año vecino.
  const irA = (a: string) =>
    alElegir((periodos.find((p) => anioDe(p.periodo) === a) ?? elegido).periodo)

  return (
    <div className="flex flex-col gap-4 max-lg:px-4 max-lg:pt-4 lg:flex-row">
      <fieldset className="m-0 flex h-12 flex-none items-center justify-between gap-1.5 rounded-lg border border-borde bg-superficie px-2 lg:h-auto">
        <legend className="sr-only">Año</legend>
        <Flecha
          etiqueta="Año anterior"
          trazo="M15 6l-6 6 6 6"
          desactivada={i >= anios.length - 1}
          alPulsar={() => irA(anios[i + 1])}
        />
        <span
          aria-live="polite"
          className="min-w-16 text-center font-bold text-20 text-marino tabular-nums lg:text-28"
        >
          {anio}
        </span>
        <Flecha
          etiqueta="Año siguiente"
          trazo="M9 6l6 6-6 6"
          desactivada={i <= 0}
          alPulsar={() => irA(anios[i - 1])}
        />
      </fieldset>
      <fieldset className="m-0 flex min-w-0 flex-1 gap-2 border-0 p-0 lg:gap-4">
        <legend className="sr-only">Periodo</legend>
        {periodos
          .filter((p) => anioDe(p.periodo) === anio)
          .map((p) => {
            const activo = p.periodo === elegido.periodo
            return (
              <button
                key={p.periodo}
                type="button"
                aria-pressed={activo}
                onClick={() => alElegir(p.periodo)}
                className={`flex min-h-14 min-w-0 flex-1 items-center gap-4 rounded-lg border px-3 py-2 text-left lg:min-h-18 lg:px-5.5 lg:py-3.5 ${FOCO} ${activo ? 'border-marino bg-marino text-fondo lg:border-2 lg:border-dorado lg:bg-dorado-suave lg:text-texto' : 'border-borde-campo bg-superficie text-texto lg:border-borde'}`}
              >
                <span className="flex min-w-0 flex-1 flex-col justify-center gap-1 lg:gap-0.75">
                  <span className="font-bold text-15 tabular-nums lg:text-17">
                    {p.periodo}
                  </span>
                  <span
                    className={`text-14 tabular-nums lg:hidden ${activo ? 'text-sobre-marino-tenue' : 'text-texto-2'}`}
                  >
                    {detalleCorto(p)}
                  </span>
                  <span className="text-13 text-texto-2 tabular-nums max-lg:hidden">
                    Ciclo {ciclo(p.ciclo)} · {detalle(p)}
                  </span>
                </span>
                {p.merito && enPodio(p.merito) && (
                  <span
                    className={`flex h-11 w-10 flex-none items-center justify-center rounded-full max-lg:hidden ${MEDALLA[p.merito.puesto]}`}
                  >
                    <span className="flex h-8.5 w-7.5 items-center justify-center rounded-full bg-marino font-bold text-15 text-fondo tabular-nums">
                      {ordinal(p.merito.puesto)}
                    </span>
                  </span>
                )}
              </button>
            )
          })}
      </fieldset>
    </div>
  )
}
