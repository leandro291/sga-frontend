import { type KeyboardEvent, useId, useState } from 'react'
import type { components } from '@/lib/api/schema'
import { foco } from '@/utils/estilos'
import { cicloCorto, planCorto, promedio } from '../utils/formato'
import { CursosPorCiclo } from './cursos-por-ciclo'
import { DetalleCurso, HojaCurso, PanelCurso } from './detalle-curso'
import { Equivalencias } from './equivalencias'
import { PlanesDeEstudio } from './planes-de-estudio'

type Plan = components['schemas']['PlanAcademico']
type Pestana = 'cursos' | 'equivalencias'

/**
 * Escritorio de «Plan Académico»: planes, datos del alumno y resumen, las pestañas
 * «Cursos del plan» y «Equivalencias» y el detalle del curso elegido (panel desde `xl`,
 * hoja por debajo). Todo lo que muestra llega del servidor; aquí no se calcula nada.
 * Debe tener al menos un curso.
 */
export function PlanAcademico({ plan }: { plan: Plan }) {
  const id = useId()
  const { estudiante, resumen, ciclos, cursos, equivalencias } = plan
  const [pestana, setPestana] = useState<Pestana>('cursos')
  const [elegido, setElegido] = useState(
    () =>
      (cursos.find((c) => c.ciclo === estudiante.ciclo_actual) ?? cursos[0])
        .codigo,
  )
  const [enHoja, setEnHoja] = useState(false)
  const curso = cursos.find((c) => c.codigo === elegido) ?? cursos[0]

  function elegir(codigo: string) {
    setElegido(codigo)
    // Desde `xl` el panel está a la vista; por debajo no cabe y se abre la hoja.
    if (!window.matchMedia('(min-width: 80rem)').matches) setEnHoja(true)
  }

  const datos: [string, string][] = [
    ['Ingreso', estudiante.ingreso],
    [
      'Ciclo actual',
      estudiante.ciclo_actual === null
        ? '—'
        : cicloCorto(estudiante.ciclo_actual),
    ],
    ['Sede', estudiante.sede],
    [
      'Cursos obligatorios aprobados',
      `${resumen.cursos_aprobados} de ${resumen.cursos_total}`,
    ],
    [
      'Créditos obligatorios aprobados',
      `${resumen.creditos_aprobados} de ${resumen.creditos_total}`,
    ],
    [
      'Créditos electivos',
      `${resumen.creditos_electivos_aprobados} de ${resumen.creditos_electivos_requeridos}`,
    ],
    ['Promedio ponderado', promedio(resumen.promedio_ponderado)],
  ]
  const pestanas: [Pestana, string, number][] = [
    ['cursos', 'Cursos del plan', cursos.length],
  ]
  if (equivalencias)
    pestanas.push([
      'equivalencias',
      `Equivalencias con el ${planCorto(equivalencias.plan)}`,
      equivalencias.filas.length,
    ])

  // Flechas, Inicio y Fin cambian de pestaña, como pide el patrón de pestañas.
  function teclado(e: KeyboardEvent<HTMLButtonElement>) {
    const tecla = e.key
    const i = pestanas.findIndex(([p]) => p === pestana)
    const siguiente =
      tecla === 'ArrowRight'
        ? (i + 1) % pestanas.length
        : tecla === 'ArrowLeft'
          ? (i - 1 + pestanas.length) % pestanas.length
          : tecla === 'Home'
            ? 0
            : tecla === 'End'
              ? pestanas.length - 1
              : -1
    if (siguiente < 0) return
    e.preventDefault()
    setPestana(pestanas[siguiente][0])
    document.getElementById(`${id}-${pestanas[siguiente][0]}`)?.focus()
  }

  const tituloPanel = `${id}-detalle`
  const tituloHoja = `${id}-hoja`

  return (
    <div className="px-8 pt-7 pb-12 xl:flex xl:items-start xl:gap-7">
      <div className="flex min-w-0 flex-col gap-7 xl:flex-1">
        <PlanesDeEstudio planes={plan.planes} />
        <section
          aria-label={`Cursos del ${planCorto(plan.plan.nombre)}`}
          className="overflow-hidden rounded-lg border border-borde bg-superficie"
        >
          <dl className="grid grid-cols-[repeat(auto-fit,minmax(10rem,1fr))] gap-x-8 gap-y-4 border-borde border-b px-5.5 py-4.5">
            {datos.map(([etiqueta, valor]) => (
              <div key={etiqueta} className="flex flex-col gap-0.5">
                <dt className="text-13 text-texto-2">{etiqueta}</dt>
                <dd className="font-medium text-15 tabular-nums">{valor}</dd>
              </div>
            ))}
          </dl>
          <div
            role="tablist"
            aria-label="Detalle del plan"
            className="flex gap-1.5 border-borde border-b px-4"
          >
            {pestanas.map(([p, texto, n]) => (
              <button
                key={p}
                id={`${id}-${p}`}
                type="button"
                role="tab"
                aria-selected={pestana === p}
                aria-controls={`${id}-panel-${p}`}
                tabIndex={pestana === p ? 0 : -1}
                onClick={() => setPestana(p)}
                onKeyDown={teclado}
                className={`h-13 border-0 border-b-3 bg-transparent px-4 font-semibold text-15 ${foco} ${
                  pestana === p
                    ? 'border-resalte text-marino'
                    : 'border-transparent text-texto-2'
                }`}
              >
                {texto} <span className="font-medium text-texto-2">({n})</span>
              </button>
            ))}
          </div>
          <div
            role="tabpanel"
            id={`${id}-panel-cursos`}
            aria-labelledby={`${id}-cursos`}
            hidden={pestana !== 'cursos'}
          >
            <CursosPorCiclo
              ciclos={ciclos}
              cursos={cursos}
              cicloActual={estudiante.ciclo_actual}
              elegido={elegido}
              alElegir={elegir}
            />
          </div>
          {equivalencias && (
            <div
              role="tabpanel"
              id={`${id}-panel-equivalencias`}
              aria-labelledby={`${id}-equivalencias`}
              hidden={pestana !== 'equivalencias'}
            >
              <Equivalencias
                equivalencias={equivalencias}
                planOrigen={plan.plan.nombre}
                cursos={cursos}
              />
            </div>
          )}
        </section>
      </div>

      <PanelCurso idTitulo={tituloPanel}>
        <DetalleCurso curso={curso} cursos={cursos} alElegir={setElegido} />
      </PanelCurso>

      {enHoja && (
        <HojaCurso idTitulo={tituloHoja} alCerrar={() => setEnHoja(false)}>
          <DetalleCurso
            curso={curso}
            cursos={cursos}
            alElegir={setElegido}
            idTitulo={tituloHoja}
          />
        </HojaCurso>
      )}
    </div>
  )
}
