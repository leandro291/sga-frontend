import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'
import { foco } from '@/utils/estilos'
import { Tarjeta } from './tarjeta'

const CADA_MS = 6000
const PAUSA = 'M8 5v14M16 5v14'
const REANUDAR = 'M7 5l12 7-12 7z'

/** Una diapositiva: las clases van completas para que Tailwind las genere. */
export type Diapositiva = {
  rotulo: string
  titulo: string
  etiqueta: string
  fondo: string
  claseRotulo: string
  claseEtiqueta: string
  claseIcono: string
  /** Atributo `d` del icono (viewBox 24, trazo). */
  icono: string
}

const boton = cn(
  'flex size-11 flex-none items-center justify-center rounded-md text-marino-2 hover:bg-accion-suave',
  foco,
)

/**
 * Carrusel de las diapositivas fijas. Gira cada 6 s; se puede pausar (WCAG 2.2.2)
 * y con `prefers-reduced-motion: reduce` arranca en pausa. Al pausar, el lector
 * oye los cambios (`aria-live`); girando solo, no.
 */
export function Anuncios({
  diapositivas,
  className,
}: {
  diapositivas: Diapositiva[]
  className?: string
}) {
  const [i, setI] = useState(0)
  const [pausa, setPausa] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const total = diapositivas.length
  const ir = (n: number) => setI((n + total) % total)

  // Depende de `i`: tras un cambio a mano, el giro vuelve a esperar los 6 s.
  useEffect(() => {
    if (pausa) return
    const t = setTimeout(() => setI((i + 1) % total), CADA_MS)
    return () => clearTimeout(t)
  }, [i, pausa, total])

  const a = diapositivas[i]
  return (
    <Tarjeta
      id="w-anun"
      titulo="Anuncios académicos"
      aria-roledescription="carrusel"
      className={className}
    >
      <div aria-live={pausa ? 'polite' : 'off'}>
        {/* biome-ignore lint/a11y/useSemanticElements: el patrón del carrusel (APG) pide role="group" con aria-roledescription; un fieldset no vale para una diapositiva. */}
        <div
          role="group"
          aria-roledescription="diapositiva"
          aria-label={`${a.titulo}. ${a.etiqueta}. ${a.rotulo}`}
          className={cn(
            'flex h-62 gap-4 overflow-hidden p-4 lg:h-100 lg:gap-6 lg:p-8',
            a.fondo,
          )}
        >
          <span className="flex min-w-0 flex-1 flex-col justify-center gap-3 lg:gap-4">
            <span
              className={cn(
                'font-semibold text-14 lg:text-13 lg:uppercase lg:tracking-wider',
                a.claseRotulo,
              )}
            >
              {a.rotulo}
            </span>
            <span className="font-bold text-22 leading-tight lg:text-44 lg:leading-none">
              {a.titulo}
            </span>
            <span
              className={cn(
                'inline-flex min-h-8 items-center self-start rounded-full px-3 py-1 font-semibold text-14 lg:px-6 lg:text-15',
                a.claseEtiqueta,
              )}
            >
              {a.etiqueta}
            </span>
          </span>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className={cn(
              'size-18 flex-none self-center lg:size-60',
              a.claseIcono,
            )}
          >
            <path d={a.icono} />
          </svg>
        </div>
      </div>
      <div className="flex min-h-15 items-center justify-between gap-2 border-borde border-t p-2 lg:h-13.5 lg:px-4 lg:py-0">
        <div className="flex items-center gap-2 lg:gap-0">
          {diapositivas.map((x, n) => (
            <button
              key={x.titulo}
              type="button"
              aria-label={`Ir al anuncio ${n + 1}`}
              aria-current={n === i ? 'true' : undefined}
              onClick={() => ir(n)}
              className={cn(
                'flex h-11 w-11 items-center justify-center rounded-md lg:w-7',
                foco,
              )}
            >
              <span
                className={cn(
                  'h-2 rounded-full',
                  n === i ? 'w-6 bg-marino' : 'w-2 bg-texto-2',
                )}
              />
            </button>
          ))}
          <span className="text-13 text-texto-2 tabular-nums max-lg:sr-only lg:ml-2">
            {i + 1} de {total}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Anuncio anterior"
            onClick={() => ir(i - 1)}
            className={boton}
          >
            <Icono d="M15 6l-6 6 6 6" />
          </button>
          <button
            type="button"
            aria-label={pausa ? 'Reanudar anuncios' : 'Pausar anuncios'}
            onClick={() => setPausa(!pausa)}
            className={boton}
          >
            <Icono d={pausa ? REANUDAR : PAUSA} />
          </button>
          <button
            type="button"
            aria-label="Anuncio siguiente"
            onClick={() => ir(i + 1)}
            className={boton}
          >
            <Icono d="M9 6l6 6-6 6" />
          </button>
        </div>
      </div>
    </Tarjeta>
  )
}

function Icono({ d }: { d: string }) {
  return (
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
      <path d={d} />
    </svg>
  )
}
