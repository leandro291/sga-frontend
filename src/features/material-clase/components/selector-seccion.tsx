import type { components } from '@/lib/api/schema'
import { FOCO } from '../utils/clases'

type Seccion = components['schemas']['SeccionMaterial']

/**
 * Las secciones del docente: tarjetas en escritorio (la elegida con borde
 * dorado) y chips en el celular (la elegida en marino).
 */
export function SelectorSeccion({
  secciones,
  elegida,
  alElegir,
}: {
  secciones: Seccion[]
  elegida: number
  alElegir: (id: number) => void
}) {
  return (
    // biome-ignore lint/a11y/useSemanticElements: grupo de botones, no un formulario
    <div
      role="group"
      aria-label="Sección"
      className="flex gap-2 overflow-x-auto border-borde border-b bg-superficie px-4 py-2 lg:gap-4 lg:border-0 lg:bg-transparent lg:p-1"
    >
      {secciones.map((s) => {
        const si = s.id === elegida
        return (
          <button
            key={s.id}
            type="button"
            aria-pressed={si}
            onClick={() => alElegir(s.id)}
            className={`flex min-h-12 min-w-22 flex-none flex-col justify-center rounded-md border px-3 py-1 text-left tabular-nums lg:min-h-19 lg:shrink-0 lg:grow lg:basis-55 lg:gap-0.5 lg:rounded-lg lg:px-5.5 lg:py-3.5 ${FOCO} ${
              si
                ? 'border-marino bg-marino text-fondo lg:border-2 lg:border-dorado lg:bg-dorado-suave lg:text-texto'
                : 'border-borde-campo bg-superficie text-texto lg:border-borde'
            }`}
          >
            <span className="font-bold text-15 lg:hidden">{s.seccion}</span>
            <span
              className={`text-14 lg:hidden ${si ? 'text-sobre-marino-tenue' : 'text-texto-2'}`}
            >
              {s.curso_codigo}
            </span>
            <span className="font-semibold text-15 text-marino-2 max-lg:hidden">
              {s.curso_codigo} · {s.seccion}
            </span>
            <span className="wrap-anywhere font-bold text-16 max-lg:hidden">
              {s.curso_nombre}
            </span>
          </button>
        )
      })}
    </div>
  )
}
