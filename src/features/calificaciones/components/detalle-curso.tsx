import { Link, type LinkProps } from '@tanstack/react-router'
import { useId } from 'react'
import { ChipEstado } from '@/components/chip-estado'
import type { components } from '@/lib/api/schema'
import { foco } from '@/utils/estilos'
import {
  celda,
  celdaPromedio,
  celdaUnidad,
  chipSinNota,
} from '../utils/formato'
import { ValorNota } from './valor-nota'

type Curso = components['schemas']['CursoCalificado']

const ENLACE = `flex h-11 items-center gap-2 whitespace-nowrap px-3.5 font-semibold text-15 text-accion hover:text-marino-2 print:hidden ${foco}`

function Flecha() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M9 6l6 6-6 6" />
    </svg>
  )
}

/** Escritorio: U1 a U4 y PROM FINAL del curso, la fórmula con sus pesos y la nota de cada evaluación. */
export function DetalleCurso({
  curso,
  rutaAsistencia,
}: {
  curso: Curso
  rutaAsistencia?: LinkProps['to']
}) {
  const id = useId()
  return (
    <section
      aria-labelledby={`${id}-titulo`}
      className="overflow-hidden rounded-lg border border-borde bg-superficie"
    >
      <div className="flex gap-1.5 border-borde border-b px-4">
        <h2
          id={`${id}-titulo`}
          className="flex h-13 items-center border-resalte border-b-3 px-4 font-semibold text-16 text-marino"
        >
          Calificaciones · {curso.codigo} {curso.nombre}
        </h2>
        <nav
          aria-label="Este curso en otras ventanas"
          className="ml-auto flex items-center"
        >
          {rutaAsistencia && (
            <Link to={rutaAsistencia} className={ENLACE}>
              Asistencia <Flecha />
            </Link>
          )}
          <Link
            to="/material"
            search={{ curso: curso.codigo }}
            className={ENLACE}
          >
            Sílabo y material <Flecha />
          </Link>
        </nav>
      </div>
      <div className="flex flex-col gap-6 px-5.5 py-6">
        <dl className="grid grid-cols-5 gap-2.5">
          {[
            ...curso.unidades.map(
              (u) => [`U${u.numero}`, celdaUnidad(u)] as const,
            ),
            ['PROM FINAL', celdaPromedio(curso.promedio)] as const,
          ].map(([etiqueta, celda]) => (
            <div
              key={etiqueta}
              className="flex flex-col items-center gap-1.5 rounded-lg border border-borde px-2 py-5"
            >
              <dt className="font-semibold text-13 text-texto-2">{etiqueta}</dt>
              <dd className="font-bold text-28 tabular-nums leading-none">
                <ValorNota celda={celda} />
              </dd>
            </div>
          ))}
        </dl>

        <section
          aria-labelledby={`${id}-estructura`}
          className="overflow-hidden rounded-lg border border-borde"
        >
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 border-borde border-b px-5.5 py-3">
            <h3
              id={`${id}-estructura`}
              className="font-semibold text-16 text-marino"
            >
              Estructura de calificaciones
            </h3>
            <span className="text-15 text-texto-2 tabular-nums">
              {curso.codigo} {curso.nombre} · Sección {curso.seccion}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-x-5.5 gap-y-3.5 border-borde border-b bg-dorado-suave p-5.5">
            <span className="font-semibold text-13 text-dorado-texto uppercase tracking-wider">
              Fórmula
            </span>
            <p className="flex flex-wrap items-center gap-2.5 font-semibold text-16 tabular-nums">
              <span className="font-bold text-20 text-marino">PROM FINAL</span>
              <span>=</span>
              {curso.evaluaciones.map((e, i) => (
                <span
                  key={e.codigo}
                  className="inline-flex items-center gap-2.5"
                >
                  {i > 0 && <span className="text-texto-2">+</span>}
                  <span className="inline-flex h-9 items-center gap-2 rounded-md border border-borde bg-superficie px-3.5">
                    <span className="text-dorado-texto">{e.peso} %</span>{' '}
                    <span className="font-bold text-marino">{e.codigo}</span>
                  </span>
                </span>
              ))}
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-180 border-collapse text-15">
              <thead>
                <tr className="border-borde border-b text-left text-texto-2">
                  <th
                    scope="col"
                    className="w-24 py-3 pr-3.5 pl-5.5 font-semibold"
                  >
                    Código
                  </th>
                  <th scope="col" className="px-3.5 py-3 font-semibold">
                    Evaluación
                  </th>
                  <th scope="col" className="w-60 px-3.5 py-3 font-semibold">
                    Peso
                  </th>
                  <th
                    scope="col"
                    className="w-52 py-3 pr-5.5 pl-3.5 font-semibold"
                  >
                    Nota
                  </th>
                </tr>
              </thead>
              <tbody>
                {curso.evaluaciones.map((e) => {
                  const unidad = curso.unidades.find(
                    (u) => u.numero === e.unidad,
                  )
                  const chip = e.nota === null && unidad && chipSinNota(unidad)
                  return (
                    <tr
                      key={e.codigo}
                      className="h-13 border-atenuado border-t"
                    >
                      <th
                        scope="row"
                        className="pr-3.5 pl-5.5 text-left font-bold text-marino-2 tabular-nums"
                      >
                        {e.codigo}
                      </th>
                      <td className="px-3.5">
                        {e.nombre} · Unidad {e.unidad}
                      </td>
                      <td className="px-3.5">
                        <span className="flex items-center gap-3.5">
                          <span className="w-11 font-semibold tabular-nums">
                            {e.peso} %
                          </span>
                          <span
                            aria-hidden="true"
                            className="h-2 flex-1 overflow-hidden rounded-sm bg-atenuado"
                          >
                            <span
                              className="block h-full bg-accion"
                              style={{ width: `${e.peso}%` }}
                            />
                          </span>
                        </span>
                      </td>
                      <td className="pr-5.5 pl-3.5 font-semibold tabular-nums">
                        {chip ? (
                          <ChipEstado tono={chip.tono}>{chip.texto}</ChipEstado>
                        ) : (
                          <ValorNota celda={celda(e.nota)} />
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
              <tfoot>
                <tr className="h-13 border-borde border-t bg-fondo">
                  <th
                    scope="row"
                    colSpan={2}
                    className="pr-3.5 pl-5.5 text-left font-semibold text-marino"
                  >
                    Total
                  </th>
                  <td className="px-3.5 font-bold tabular-nums">100 %</td>
                  <td />
                </tr>
              </tfoot>
            </table>
          </div>
        </section>
      </div>
    </section>
  )
}
