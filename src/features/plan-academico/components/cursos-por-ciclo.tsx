import { useState } from 'react'
import { Vacio } from '@/components/estados'
import { foco } from '@/utils/estilos'
import {
  type CicloPlan,
  type Curso,
  cicloTitulo,
  type Filtro,
  filtrarCursos,
  PALABRA_ESTADO,
  resumenCiclo,
  tipoDeHoras,
} from '../utils/formato'
import { EstadoCurso } from './estado-curso'
import { FiltrosPlan } from './filtros-plan'

const TEXTO_ESTADO: Record<Curso['estado'], string> = {
  aprobado: 'text-exito',
  cursando: 'text-dorado-texto',
  habilitado: 'text-texto-2',
  pendiente: 'text-texto-2',
}

const th = 'px-3.5 py-3 font-semibold'
const td = 'px-3.5 py-3.5'

/**
 * «Cursos del plan»: los filtros y la tabla agrupada por ciclo. Los ciclos se pliegan
 * (abre el actual); con búsqueda o estado elegido se abren todos los que tienen coincidencias.
 * El curso elegido lo decide quien lo monta (el detalle está fuera).
 */
export function CursosPorCiclo({
  ciclos,
  cursos,
  cicloActual,
  elegido,
  alElegir,
}: {
  ciclos: CicloPlan[]
  cursos: Curso[]
  cicloActual: number | null
  elegido: string
  alElegir: (codigo: string) => void
}) {
  const [consulta, setConsulta] = useState('')
  const [filtro, setFiltro] = useState<Filtro>('todos')
  const [abiertos, setAbiertos] = useState(
    () => new Set([cicloActual ?? ciclos[0]?.ciclo]),
  )

  const filtrando = filtro !== 'todos' || consulta.trim() !== ''
  const coinciden = filtrarCursos(cursos, filtro, consulta)
  const porCodigo = new Map(cursos.map((c) => [c.codigo, c]))
  const conteos: Record<Filtro, number> = {
    todos: cursos.length,
    aprobado: 0,
    cursando: 0,
    habilitado: 0,
    pendiente: 0,
  }
  for (const c of cursos) conteos[c.estado]++
  const todosAbiertos = ciclos.every((c) => abiertos.has(c.ciclo))
  const grupos = ciclos.filter((c) =>
    filtrando ? coinciden.some((k) => k.ciclo === c.ciclo) : true,
  )

  function alternar(ciclo: number) {
    const nuevo = new Set(abiertos)
    if (!nuevo.delete(ciclo)) nuevo.add(ciclo)
    setAbiertos(nuevo)
  }

  return (
    <>
      <FiltrosPlan
        consulta={consulta}
        alBuscar={setConsulta}
        filtro={filtro}
        alFiltrar={setFiltro}
        conteos={conteos}
        filtrando={filtrando}
        todosAbiertos={todosAbiertos}
        alAlternarTodos={() =>
          setAbiertos(
            todosAbiertos ? new Set() : new Set(ciclos.map((c) => c.ciclo)),
          )
        }
      />
      {grupos.length === 0 ? (
        <Vacio
          mensaje="Ningún curso coincide con el filtro."
          accion={{
            texto: 'Quitar filtros',
            alPulsar: () => {
              setConsulta('')
              setFiltro('todos')
            },
          }}
        />
      ) : (
        <section
          aria-label="Cursos del plan por ciclo"
          // biome-ignore lint/a11y/noNoninteractiveTabindex: la región se desplaza con el teclado (guía responsive-table).
          tabIndex={0}
          className={`overflow-x-auto ${foco}`}
        >
          <table className="w-full min-w-250 border-collapse text-15">
            <thead>
              <tr className="bg-accion-suave text-left text-marino">
                <th scope="col" className={`${th} pl-5.5`}>
                  Código
                </th>
                <th scope="col" className={th}>
                  Curso
                </th>
                <th scope="col" className={`${th} text-right`}>
                  Créd.
                </th>
                <th scope="col" className={th}>
                  Tipo de hora lectiva
                </th>
                {(
                  [
                    ['T', 'Horas de teoría por semana'],
                    ['P', 'Horas de práctica por semana'],
                    ['L', 'Horas de laboratorio por semana'],
                  ] as const
                ).map(([letra, titulo]) => (
                  <th
                    key={letra}
                    scope="col"
                    className="px-2 py-3 text-center font-semibold"
                  >
                    <abbr title={titulo} className="no-underline">
                      {letra}
                    </abbr>
                  </th>
                ))}
                <th scope="col" className={th}>
                  Requisitos
                </th>
                <th scope="col" className={`${th} pr-5.5`}>
                  Estado
                </th>
              </tr>
            </thead>
            {grupos.map((g) => {
              const abierto = filtrando || abiertos.has(g.ciclo)
              return (
                <tbody key={g.ciclo}>
                  <tr className="border-borde border-t bg-fondo">
                    <th scope="rowgroup" colSpan={9} className="p-0 text-left">
                      <button
                        type="button"
                        aria-expanded={abierto}
                        disabled={filtrando}
                        onClick={() => alternar(g.ciclo)}
                        className={`flex min-h-11 w-full items-center gap-3.5 px-5.5 text-left ${foco}`}
                      >
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                          className={`flex-none text-marino-2 ${abierto ? 'rotate-90' : ''}`}
                        >
                          <path d="M9 6l6 6-6 6" />
                        </svg>
                        <span className="font-semibold text-15 text-marino">
                          {cicloTitulo(g.ciclo)}
                        </span>
                        <span className="font-normal text-13 text-texto-2">
                          {resumenCiclo(g)}
                        </span>
                      </button>
                    </th>
                  </tr>
                  {abierto &&
                    coinciden
                      .filter((c) => c.ciclo === g.ciclo)
                      .map((c) => (
                        <tr
                          key={c.codigo}
                          aria-current={c.codigo === elegido}
                          className={`border-atenuado border-t ${c.codigo === elegido ? 'bg-dorado-suave' : 'bg-superficie'}`}
                        >
                          <td
                            className={`${td} pl-5.5 font-semibold text-marino-2 tabular-nums`}
                          >
                            {c.codigo}
                          </td>
                          <td className="px-3.5 py-2">
                            <button
                              type="button"
                              onClick={() => alElegir(c.codigo)}
                              className={`flex min-h-11 items-center gap-2.5 rounded-sm text-left font-medium ${foco}`}
                            >
                              {c.nombre}
                              {c.condicion === 'electivo' && (
                                <span className="inline-flex h-5 items-center rounded-sm bg-atenuado px-2 font-semibold text-12 text-texto-2">
                                  Electivo
                                </span>
                              )}
                            </button>
                          </td>
                          <td className={`${td} text-right tabular-nums`}>
                            {c.creditos}
                          </td>
                          <td className={`${td} text-texto-2`}>
                            {tipoDeHoras(c)}
                          </td>
                          {[
                            c.horas_teoria,
                            c.horas_practica,
                            c.horas_laboratorio,
                          ].map((h, i) => (
                            <td
                              // biome-ignore lint/suspicious/noArrayIndexKey: T, P y L son posiciones fijas.
                              key={i}
                              className="px-2 py-3.5 text-center tabular-nums"
                            >
                              {h}
                            </td>
                          ))}
                          <td className="px-3.5 py-2">
                            <span className="flex flex-wrap gap-1.5">
                              {c.requisitos.map((r) => (
                                <button
                                  key={r}
                                  type="button"
                                  onClick={() => alElegir(r)}
                                  aria-label={`${r}, ${PALABRA_ESTADO[porCodigo.get(r)?.estado ?? 'pendiente'].toLowerCase()}. Ver detalle`}
                                  className={`h-11 rounded-sm border border-borde bg-superficie px-2 font-semibold text-13 tabular-nums ${TEXTO_ESTADO[porCodigo.get(r)?.estado ?? 'pendiente']} ${foco}`}
                                >
                                  {r}
                                </button>
                              ))}
                              {c.requisitos.length === 0 && (
                                <span className="text-texto-2">—</span>
                              )}
                            </span>
                          </td>
                          <td className={`${td} pr-5.5`}>
                            <EstadoCurso curso={c} />
                          </td>
                        </tr>
                      ))}
                </tbody>
              )
            })}
          </table>
        </section>
      )}
    </>
  )
}
