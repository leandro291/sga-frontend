import { ChipEstado } from '@/components/chip-estado'
import { foco } from '@/utils/estilos'
import { textoDiaCorto } from '@/utils/fecha'
import {
  claveDe,
  destinoDe,
  ESTADOS,
  estadoDe,
  type Sesion,
  textoRango,
  textoTipo,
} from '../utils/sesiones'

const SEMANAS = Array.from({ length: 16 }, (_, i) => i + 1)

// La rejilla se desplaza hasta la sesión elegida (jsdom no trae `scrollIntoView`).
const aLaVista = (boton: HTMLButtonElement | null) =>
  boton?.scrollIntoView?.({ block: 'nearest', inline: 'center' })

const FLECHA = `flex h-11 w-11 flex-none items-center justify-center rounded-md bg-superficie text-accion aria-disabled:text-borde-campo lg:w-10 lg:border lg:border-borde ${foco}`
// `aria-disabled` y no `disabled`: el foco no se pierde al llegar al extremo o al destino.
const IR = `h-11 flex-none rounded-md border border-accion bg-superficie px-3 font-semibold text-15 text-marino-2 aria-disabled:border-borde aria-disabled:text-texto-2 lg:px-4 ${foco}`

function Flecha({
  texto,
  trazo,
  alPulsar,
}: {
  texto: string
  trazo: string
  /** Sin destino (en un extremo), queda desactivada. */
  alPulsar?: () => void
}) {
  return (
    <button
      type="button"
      aria-label={texto}
      aria-disabled={!alPulsar}
      onClick={alPulsar}
      className={FLECHA}
    >
      <svg
        width="18"
        height="18"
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

/**
 * Navega las sesiones de la sección: anterior, siguiente, la de ahora o la pendiente
 * y, en escritorio, la leyenda y la rejilla de 16 semanas.
 */
export function PanelSesiones({
  sesiones,
  actual,
  alElegir,
}: {
  sesiones: Sesion[]
  actual: Sesion
  alElegir: (clave: string) => void
}) {
  const i = sesiones.findIndex((s) => claveDe(s) === claveDe(actual))
  const ir = (s?: Sesion) => s && (() => alElegir(claveDe(s)))
  const destino = destinoDe(sesiones)
  const enDestino = !!destino && claveDe(destino) === claveDe(actual)
  const textoDestino = destino?.ahora
    ? 'Ir a la clase de ahora'
    : 'Ir a la sesión pendiente'
  const estado = estadoDe(actual)

  return (
    <section
      aria-label="Sesiones"
      className="flex flex-col gap-4 rounded-lg border border-borde bg-superficie p-2 max-lg:mx-4 max-lg:mt-4 lg:px-5.5 lg:py-4"
    >
      <div className="flex items-center gap-2 lg:flex-wrap lg:gap-x-4">
        <h2 className="font-semibold text-16 text-marino max-lg:hidden">
          Sesiones
        </h2>
        <Flecha
          texto="Sesión anterior"
          trazo="M15 6l-6 6 6 6"
          alPulsar={ir(sesiones[i - 1])}
        />
        <p
          aria-live="polite"
          className="flex min-w-0 flex-1 flex-col items-center gap-1 text-center font-semibold text-15 tabular-nums lg:min-w-75 lg:flex-none"
        >
          <span>
            Semana {actual.semana}
            <span className="max-lg:hidden"> · {textoTipo(actual)}</span>
            {' · '}
            {textoDiaCorto(actual.fecha)}
            <span className="max-lg:hidden"> · {textoRango(actual)}</span>
          </span>
          <span className="flex flex-wrap items-center justify-center gap-2 font-normal text-14 text-texto-2 lg:hidden">
            {textoTipo(actual)}
            <ChipEstado tono={estado.tono}>{estado.texto}</ChipEstado>
          </span>
        </p>
        {/* Cada ancho lo pone en su sitio, para que el Tab siga el orden visual. */}
        {destino && (
          <button
            type="button"
            // El nombre empieza por el texto visible (WCAG 2.5.3).
            aria-label={`Hoy: ${textoDestino.toLowerCase()}`}
            aria-disabled={enDestino}
            onClick={ir(destino)}
            className={`${IR} lg:hidden`}
          >
            Hoy
          </button>
        )}
        <Flecha
          texto="Sesión siguiente"
          trazo="M9 6l6 6-6 6"
          alPulsar={ir(sesiones[i + 1])}
        />
        {destino && (
          <button
            type="button"
            aria-disabled={enDestino}
            onClick={ir(destino)}
            className={`${IR} max-lg:hidden`}
          >
            {textoDestino}
          </button>
        )}
        <ul
          aria-label="Leyenda"
          className="ml-auto flex flex-wrap gap-x-4.5 gap-y-1.5 text-13 text-texto-2 max-lg:hidden"
        >
          {Object.values(ESTADOS).map((e) => (
            <li key={e.texto} className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className={`size-3 rounded-sm border ${e.celda}`}
              />
              {e.texto}
            </li>
          ))}
        </ul>
      </div>

      {/* `p-2 -m-2`: sitio para el anillo y el foco, que `overflow-x-auto` recortaría. */}
      <fieldset className="-m-2 flex min-w-0 gap-2 overflow-x-auto border-0 p-2 max-lg:hidden">
        <legend className="sr-only">Elegir sesión</legend>
        {SEMANAS.map((n) => (
          <div
            key={n}
            className="flex min-w-15.5 flex-[1_0_auto] flex-col items-center gap-1.5"
          >
            <span
              className={`text-13 tabular-nums ${n === actual.semana ? 'font-bold text-marino' : 'font-medium text-texto-2'}`}
            >
              Sem. {n}
            </span>
            <span className="flex gap-1">
              {sesiones
                .filter((s) => s.semana === n)
                .map((s) => {
                  const activa = claveDe(s) === claveDe(actual)
                  return (
                    <button
                      key={claveDe(s)}
                      ref={activa ? aLaVista : undefined}
                      type="button"
                      aria-pressed={activa}
                      aria-label={`Semana ${n}, ${textoTipo(s)}, ${textoDiaCorto(s.fecha)}: ${estadoDe(s).texto.toLowerCase()}`}
                      onClick={ir(s)}
                      className={`h-8 w-7 rounded-md border font-bold text-13 focus-visible:outline-2 focus-visible:outline-accion focus-visible:outline-offset-5 ${estadoDe(s).celda} ${activa ? 'ring-2 ring-accion ring-offset-2 ring-offset-superficie' : ''}`}
                    >
                      {s.tipo}
                    </button>
                  )
                })}
            </span>
          </div>
        ))}
      </fieldset>
    </section>
  )
}
