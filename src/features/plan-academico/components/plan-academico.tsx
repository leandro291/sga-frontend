import { Link } from '@tanstack/react-router'
import { type KeyboardEvent, useId, useState } from 'react'
import { Cargando, ErrorCarga } from '@/components/estados'
import type { components } from '@/lib/api/schema'
import { foco } from '@/utils/estilos'
import { useCursosDePlan } from '../api/use-cursos-de-plan'
import { cicloCorto, planCorto, promedio } from '../utils/formato'
import { CursosPorCiclo } from './cursos-por-ciclo'
import { DetalleCurso, HojaCurso, PanelCurso } from './detalle-curso'
import { Equivalencias } from './equivalencias'
import { PlanesDeEstudio } from './planes-de-estudio'

type Plan = components['schemas']['PlanAcademico']
type PlanDeLaCarrera = components['schemas']['PlanDeLaCarrera']
type Pestana = 'cursos' | 'equivalencias'

/**
 * Escritorio de «Plan Académico»: planes, datos del alumno y resumen, las pestañas
 * «Cursos del plan» y «Equivalencias» y el detalle del curso elegido (panel desde `xl`,
 * hoja por debajo). Todo lo que muestra llega del servidor; aquí no se calcula nada.
 * `plan` debe tener al menos un curso. Con `otro` (un plan que no es el del alumno) se
 * ven sus cursos, sin estados, resumen ni equivalencias.
 */
export function PlanAcademico({
  plan,
  otro,
}: {
  plan: Plan
  otro?: PlanDeLaCarrera
}) {
  const id = useId()
  const { estudiante, resumen } = plan
  const consulta = useCursosDePlan(otro?.id)
  const { ciclos, cursos } = otro
    ? (consulta.data ?? { ciclos: [], cursos: [] })
    : plan
  const equivalencias = otro ? null : plan.equivalencias
  const cicloActual = otro ? null : estudiante.ciclo_actual
  const idVisto = otro?.id ?? plan.planes.find((p) => p.propio)?.id
  const [pestana, setPestana] = useState<Pestana>('cursos')
  const [elegido, setElegido] = useState<string>()
  const [enHoja, setEnHoja] = useState(false)
  // Al cambiar de plan, todo vuelve a su punto de partida.
  const [anterior, setAnterior] = useState(idVisto)
  if (anterior !== idVisto) {
    setAnterior(idVisto)
    setPestana('cursos')
    setElegido(undefined)
    setEnHoja(false)
  }
  // Sin elección, el primero del ciclo actual; si no hay cursos, `undefined`.
  const curso =
    cursos.find((c) => c.codigo === elegido) ??
    cursos.find((c) => c.ciclo === cicloActual) ??
    cursos.at(0)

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
        <PlanesDeEstudio planes={plan.planes} elegido={idVisto} />
        <section
          id={`${id}-cursos-del-plan`}
          tabIndex={-1}
          aria-label={`Cursos del ${planCorto(otro?.nombre ?? plan.plan.nombre)}`}
          className={`overflow-hidden rounded-lg border border-borde bg-superficie ${foco}`}
        >
          {otro ? (
            <div className="flex flex-wrap items-center justify-between gap-4 border-borde border-b px-5.5 py-4.5">
              <p className="text-15">
                Estás viendo el {otro.nombre}. Tu avance está en tu plan.
              </p>
              <Link
                to="/plan"
                resetScroll={false}
                // El enlace desaparece al volver: el foco se queda en los cursos.
                onClick={() =>
                  document.getElementById(`${id}-cursos-del-plan`)?.focus()
                }
                className={`inline-flex h-11 items-center rounded-lg border border-borde-campo px-4 font-semibold text-15 ${foco}`}
              >
                Volver a tu plan
              </Link>
            </div>
          ) : (
            <dl className="grid grid-cols-[repeat(auto-fit,minmax(10rem,1fr))] gap-x-8 gap-y-4 border-borde border-b px-5.5 py-4.5">
              {datos.map(([etiqueta, valor]) => (
                <div key={etiqueta} className="flex flex-col gap-0.5">
                  <dt className="text-13 text-texto-2">{etiqueta}</dt>
                  <dd className="font-medium text-15 tabular-nums">{valor}</dd>
                </div>
              ))}
            </dl>
          )}
          {curso ? (
            <>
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
                    {texto}{' '}
                    <span className="font-medium text-texto-2">({n})</span>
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
                  key={idVisto}
                  ciclos={ciclos}
                  cursos={cursos}
                  cicloActual={cicloActual}
                  elegido={curso.codigo}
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
                    cursos={plan.cursos}
                  />
                </div>
              )}
            </>
          ) : (
            // Solo llega aquí otro plan: el propio siempre trae cursos.
            <div className="px-5.5 py-4.5">
              {consulta.isPending ? (
                <Cargando enTarjeta />
              ) : consulta.error ? (
                <ErrorCarga
                  enTarjeta
                  mensaje="No se pudo cargar el plan."
                  alReintentar={() => consulta.refetch()}
                />
              ) : (
                <p className="text-15 text-texto-2">
                  Este plan aún no tiene cursos.
                </p>
              )}
            </div>
          )}
        </section>
      </div>

      {curso ? (
        <PanelCurso idTitulo={tituloPanel}>
          <DetalleCurso curso={curso} cursos={cursos} alElegir={setElegido} />
        </PanelCurso>
      ) : (
        // Mientras carga otro plan se guarda el hueco: la tabla no salta.
        consulta.isLoading && <div className="w-80 flex-none max-xl:hidden" />
      )}

      {enHoja && curso && (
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
