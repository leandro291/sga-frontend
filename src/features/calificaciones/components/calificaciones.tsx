import type { LinkProps } from '@tanstack/react-router'
import { useId, useRef } from 'react'
import {
  BandaVentana,
  BarraTitulo,
  BotonBanda,
} from '@/components/banda-ventana'
import { ChipEstado } from '@/components/chip-estado'
import { PestanasRegistro } from '@/components/pestanas-registro'
import { type ColumnaTabla, Tabla } from '@/components/tabla'
import type { components } from '@/lib/api/schema'
import { botonDeFila, foco } from '@/utils/estilos'
import { celda, celdaPromedio, celdaUnidad } from '../utils/formato'
import { DetalleCurso } from './detalle-curso'
import { ValorNota } from './valor-nota'

type Periodo = components['schemas']['PeriodoCalificado']
type Curso = components['schemas']['CursoCalificado']
type Ruta = LinkProps['to']

const UNIDADES = [1, 2, 3, 4]

// En la hoja impresa el ancho es el de un papel (menos de `lg`): se imprime el diseño de escritorio.
const SOLO_ESCRITORIO = 'max-lg:hidden max-lg:print:block'
const SOLO_CELULAR = 'lg:hidden print:hidden'

function columnasDe(alElegir: (codigo: string) => void): ColumnaTabla<Curso>[] {
  return [
    {
      id: 'curso',
      header: 'Curso',
      cell: ({ row }) => (
        <button
          type="button"
          onClick={() => alElegir(row.original.codigo)}
          className={`min-h-11 min-w-64 whitespace-normal rounded-sm py-1.5 text-left font-medium text-15 print:min-h-0 ${botonDeFila}`}
        >
          <span className="font-semibold text-marino-2 tabular-nums">
            {row.original.codigo}
          </span>{' '}
          · {row.original.nombre}
        </button>
      ),
    },
    { accessorKey: 'seccion', header: 'Sección' },
    {
      id: 'docente',
      header: 'Docente',
      cell: ({ row }) => (
        <span className="block min-w-40 whitespace-normal py-1.5 text-texto-2">
          {row.original.docente}
        </span>
      ),
    },
    ...UNIDADES.map(
      (n): ColumnaTabla<Curso> => ({
        id: `u${n}`,
        header: () => <span className="block text-center">U{n}</span>,
        cell: ({ row }) => {
          const unidad = row.original.unidades.find((u) => u.numero === n)
          return (
            <span className="block text-center font-semibold tabular-nums">
              {unidad && <ValorNota celda={celdaUnidad(unidad)} />}
            </span>
          )
        },
      }),
    ),
    {
      id: 'promedio',
      header: () => <span className="block text-center">PROM FINAL</span>,
      cell: ({ row }) => (
        <span className="block text-center font-semibold tabular-nums">
          <ValorNota celda={celdaPromedio(row.original.promedio)} />
        </span>
      ),
    },
  ]
}

/** Las notas de las unidades que aún no tienen la suya, porque les falta alguna evaluación. */
function NotasSueltas({ curso }: { curso: Curso }) {
  const sueltas = curso.evaluaciones.filter(
    (e) =>
      e.nota !== null &&
      curso.unidades.find((u) => u.numero === e.unidad)?.nota === null,
  )
  if (!sueltas.length) return null
  return (
    <ul
      aria-label="Notas por evaluación"
      className="flex flex-wrap gap-x-4 gap-y-1 text-14 tabular-nums"
    >
      {sueltas.map((e) => (
        <li key={e.codigo} className="font-semibold">
          <span className="text-marino-2">{e.codigo}</span>{' '}
          <ValorNota celda={celda(e.nota)} />
        </li>
      ))}
    </ul>
  )
}

/**
 * «Registro de Calificaciones» del estudiante: un periodo a la vez, con la tabla de sus cursos
 * (tarjetas en el celular) y, en escritorio, el detalle del curso elegido. Todo lo que se pinta
 * llega del backend.
 */
export function Calificaciones({
  periodos,
  elegido,
  curso,
  alElegirPeriodo,
  alElegirCurso,
  rutaCalificaciones,
  rutaAsistencia,
}: {
  periodos: Periodo[]
  elegido: Periodo
  curso: Curso
  alElegirPeriodo: (periodo: string) => void
  alElegirCurso: (codigo: string) => void
  /** Las rutas de las pestañas del celular; una ausente queda atenuada. */
  rutaCalificaciones?: Ruta
  rutaAsistencia?: Ruta
}) {
  const id = useId()
  const actual = periodos.find((p) => p.estado === 'en_curso')
  const esActual = elegido.estado === 'en_curso'
  const selector = useRef<HTMLSelectElement>(null)
  const titulo = `Mis secciones · ${elegido.cursos.length}`

  return (
    <>
      <div className="print:hidden">
        <BandaVentana
          carpeta="Gestión Educativa"
          titulo="Registro de Calificaciones"
          contexto={elegido.periodo}
        >
          <BotonBanda onClick={() => window.print()}>Imprimir</BotonBanda>
        </BandaVentana>
        <BarraTitulo
          titulo="Registro de Calificaciones"
          derecha={elegido.periodo}
        />
        <PestanasRegistro
          calificaciones={rutaCalificaciones}
          asistencia={rutaAsistencia}
        />
      </div>

      <div className="flex flex-col lg:gap-7 lg:px-8 lg:pt-7 lg:pb-12 print:p-0">
        <section
          aria-labelledby={`${id}-titulo`}
          className="lg:overflow-hidden lg:rounded-lg lg:border lg:border-borde lg:bg-superficie"
        >
          <div className="flex flex-wrap items-end justify-between gap-x-7 gap-y-3 border-borde border-b bg-superficie px-4 py-3 lg:items-center lg:px-5.5 lg:py-4 print:justify-start">
            <h2
              id={`${id}-titulo`}
              className="font-semibold text-16 text-marino max-lg:hidden max-lg:print:block"
            >
              {titulo}
            </h2>
            {/* La banda y el selector no se imprimen: la hoja dice aquí su periodo. */}
            <p className="hidden text-15 text-texto-2 print:block">
              Periodo {elegido.periodo}
            </p>
            <div className="flex flex-col gap-1.5 lg:flex-row lg:items-center lg:gap-3 print:hidden">
              <label htmlFor={`${id}-periodo`} className="text-13 text-texto-2">
                Periodo
              </label>
              <div className="flex flex-wrap items-center gap-3">
                <select
                  ref={selector}
                  id={`${id}-periodo`}
                  value={elegido.periodo}
                  onChange={(e) => alElegirPeriodo(e.target.value)}
                  className={`h-11 min-w-48 rounded-md border border-borde-campo bg-superficie px-3 font-semibold text-16 text-texto tabular-nums max-lg:flex-1 ${foco}`}
                >
                  {periodos.map((p) => (
                    <option key={p.periodo} value={p.periodo}>
                      {p.periodo} ·{' '}
                      {p.estado === 'en_curso' ? 'Actual' : 'Finalizado'}
                    </option>
                  ))}
                </select>
                {!esActual && (
                  <ChipEstado tono="pendiente">Periodo pasado</ChipEstado>
                )}
                {!esActual && actual && (
                  <button
                    type="button"
                    onClick={() => {
                      alElegirPeriodo(actual.periodo)
                      // El botón desaparece: el foco pasa al desplegable.
                      selector.current?.focus()
                    }}
                    className={`h-11 rounded-md border border-borde-campo bg-superficie px-4 font-semibold text-15 text-accion hover:bg-accion-suave max-lg:w-full ${foco}`}
                  >
                    Volver al periodo actual
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className={SOLO_ESCRITORIO}>
            <Tabla
              columnas={columnasDe(alElegirCurso)}
              datos={elegido.cursos}
              titulo={titulo}
              vacio={null}
              destacada={(c) => c.codigo === curso.codigo}
              clicable
            />
          </div>

          <div className={`flex flex-col gap-4 px-4 pt-4 pb-6 ${SOLO_CELULAR}`}>
            <h2 className="font-bold text-18 text-marino">{titulo}</h2>
            {elegido.cursos.map((c) => (
              <article
                key={c.codigo}
                aria-labelledby={`${id}-${c.codigo}`}
                className="flex flex-col gap-3 rounded-lg border border-borde bg-superficie p-4"
              >
                <div className="flex flex-col gap-1">
                  <h3 id={`${id}-${c.codigo}`} className="font-bold text-16">
                    {c.nombre}
                  </h3>
                  <p className="text-14 text-texto-2 tabular-nums">
                    <span className="font-semibold text-marino-2">
                      {c.codigo}
                    </span>{' '}
                    · Sección {c.seccion}
                  </p>
                </div>
                <dl className="grid grid-cols-5 gap-1.5">
                  {[
                    ...c.unidades.map(
                      (u) => [`U${u.numero}`, celdaUnidad(u)] as const,
                    ),
                    ['PROM', celdaPromedio(c.promedio)] as const,
                  ].map(([etiqueta, celda]) => (
                    <div
                      key={etiqueta}
                      className="flex flex-col items-center gap-0.5 rounded-md border border-borde py-1.5"
                    >
                      <dt className="font-semibold text-13 text-texto-2">
                        {etiqueta}
                        {etiqueta === 'PROM' && (
                          <span className="sr-only"> FINAL</span>
                        )}
                      </dt>
                      <dd className="font-bold text-17 tabular-nums">
                        <ValorNota celda={celda} />
                      </dd>
                    </div>
                  ))}
                </dl>
                <NotasSueltas curso={c} />
              </article>
            ))}
          </div>
        </section>

        <div className={SOLO_ESCRITORIO}>
          {/* `key`: el detalle es de cada curso. */}
          <DetalleCurso
            key={`${elegido.periodo}-${curso.codigo}`}
            curso={curso}
            rutaAsistencia={rutaAsistencia}
          />
        </div>
      </div>
    </>
  )
}
