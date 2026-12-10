import type { components } from '@/lib/api/schema'
import { textoDias } from '../utils/formato'

type Seccion = components['schemas']['SeccionDocente']

// Sin `cn`: un `text-15` le quitaría el color al `text-*`.
const FOCO =
  'focus-visible:outline-2 focus-visible:outline-accion focus-visible:outline-offset-2'

/** Las secciones del docente como botones: tarjetas en escritorio, chips en el celular. */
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
    // `overflow-x-auto` vuelve auto también el eje Y y recorta el contorno del foco (4 px hacia
    // afuera): en el celular `py-2` y `px-4` le dan sitio; en escritorio, `lg:p-1.5` y `lg:-m-1.5` dejan la tarjeta donde estaba.
    <fieldset className="m-0 flex min-w-0 gap-2 overflow-x-auto border-borde border-b bg-superficie px-4 py-2 lg:-m-1.5 lg:gap-4 lg:border-0 lg:bg-transparent lg:p-1.5 lg:pb-3">
      <legend className="sr-only">Sección</legend>
      {secciones.map((s) => {
        const activa = s.id === elegida
        return (
          <button
            key={s.id}
            type="button"
            aria-pressed={activa}
            onClick={() => alElegir(s.id)}
            className={`flex min-h-12 min-w-22 flex-none flex-col justify-center rounded-md border px-3 py-1 text-left lg:min-h-21 lg:flex-[1_0_15rem] lg:gap-0.5 lg:rounded-lg lg:px-5.5 lg:py-3.5 ${FOCO} ${activa ? 'border-marino bg-marino text-fondo lg:border-2 lg:border-dorado lg:bg-dorado-suave lg:text-texto' : 'border-borde-campo bg-superficie text-texto lg:border-borde'}`}
          >
            <span className="font-bold text-15 tabular-nums lg:hidden">
              {s.seccion}
            </span>
            <span
              className={`text-14 tabular-nums lg:hidden ${activa ? 'text-sobre-marino-tenue' : 'text-texto-2'}`}
            >
              {s.curso_codigo}
            </span>
            <span className="font-semibold text-15 text-marino-2 tabular-nums max-lg:hidden">
              {s.curso_codigo} · {s.seccion}
            </span>
            <span className="font-bold text-16 max-lg:hidden">
              {s.curso_nombre}
            </span>
            <span className="text-13 text-texto-2 tabular-nums max-lg:hidden">
              {s.alumnos} alumnos · {textoDias(s.dias)}
            </span>
          </button>
        )
      })}
    </fieldset>
  )
}
