import { useId, useState } from 'react'
import { type ColumnaTabla, Tabla } from '@/components/tabla'
import type { components } from '@/lib/api/schema'
import { normalizar } from '@/utils/texto'
import { Nota } from './nota'

type Alumno = components['schemas']['AlumnoDeSeccion']
// `n` es la posición en la lista completa: no cambia al buscar.
type Fila = Alumno & { n: number }

const FOCO =
  'focus-visible:outline-2 focus-visible:outline-accion focus-visible:outline-offset-2'

type Alinear = 'text-left' | 'text-center' | 'text-right'
const cabecera = (texto: string, alinear: Alinear) => () => (
  <span className={`block ${alinear}`}>{texto}</span>
)

const COLUMNAS: ColumnaTabla<Fila>[] = [
  {
    id: 'n',
    header: cabecera('N.º', 'text-right'),
    cell: ({ row }) => (
      <span className="block text-right text-texto-2 tabular-nums">
        {row.original.n}
      </span>
    ),
  },
  {
    id: 'codigo',
    header: cabecera('Código', 'text-left'),
    cell: ({ row }) => (
      <span className="tabular-nums">{row.original.codigo}</span>
    ),
  },
  {
    id: 'nombre',
    header: cabecera('Apellidos y nombres', 'text-left'),
    cell: ({ row }) => (
      <span className="font-medium">{row.original.nombre}</span>
    ),
  },
  ...[0, 1, 2, 3].map(
    (i): ColumnaTabla<Fila> => ({
      id: `u${i + 1}`,
      header: cabecera(`U${i + 1}`, 'text-center'),
      cell: ({ row }) => (
        <span className="block text-center font-semibold tabular-nums">
          <Nota valor={row.original.unidades[i]?.nota ?? null} />
        </span>
      ),
    }),
  ),
  {
    id: 'promedio',
    header: cabecera('Promedio parcial', 'text-center'),
    cell: ({ row }) => (
      <span className="block text-center font-bold tabular-nums">
        <Nota valor={row.original.promedio} />
      </span>
    ),
  },
  {
    id: 'faltas',
    header: cabecera('Faltas', 'text-center'),
    cell: ({ row }) => (
      <span className="block text-center tabular-nums">
        {row.original.faltas}
      </span>
    ),
  },
  {
    id: 'asistencia',
    header: cabecera('Asistencia', 'text-right'),
    cell: ({ row }) => (
      <span className="block text-right tabular-nums">
        {row.original.asistencia} %
      </span>
    ),
  },
]

const textoFaltas = (n: number) => (n === 1 ? '1 falta' : `${n} faltas`)

/** Alumnos de la sección con buscador: tabla en escritorio, tarjetas en el celular. */
export function ListaAlumnos({ alumnos }: { alumnos: Alumno[] }) {
  const id = useId()
  const [q, setQ] = useState('')
  const todos: Fila[] = alumnos.map((a, i) => ({ ...a, n: i + 1 }))
  const buscado = normalizar(q.trim())
  const filas = buscado
    ? todos.filter(
        (a) =>
          normalizar(a.nombre).includes(buscado) || a.codigo.includes(buscado),
      )
    : todos
  const conteo = buscado
    ? `${filas.length} de ${todos.length}`
    : `${todos.length} alumnos`

  return (
    <div>
      <div className="flex flex-col gap-2 max-lg:mb-4 lg:flex-row lg:flex-wrap lg:items-center lg:gap-x-5.5 lg:gap-y-2.5 lg:border-atenuado lg:border-b lg:px-5.5 lg:py-4">
        <label htmlFor={`${id}-q`} className="font-semibold text-15">
          Buscar alumno
        </label>
        <input
          id={`${id}-q`}
          type="search"
          value={q}
          maxLength={60}
          placeholder="Nombre o código"
          onChange={(e) => setQ(e.target.value)}
          className={`h-12 min-w-0 rounded-md border border-borde-campo bg-superficie px-3 text-16 text-texto lg:h-11 lg:flex-[0_1_20rem] lg:px-3.5 lg:text-15 ${FOCO}`}
        />
        <span
          role="status"
          className="text-14 text-texto-2 tabular-nums lg:text-15"
        >
          {conteo}
        </span>
      </div>

      {filas.length === 0 ? (
        <p className="rounded-lg border border-borde bg-superficie p-4 text-14 text-texto-2 lg:rounded-none lg:border-0 lg:px-5.5 lg:py-7 lg:text-15">
          {buscado
            ? `Ningún alumno coincide con «${q.trim()}».`
            : 'Esta sección no tiene alumnos.'}
        </p>
      ) : (
        <>
          <div className="max-lg:hidden">
            <Tabla
              columnas={COLUMNAS}
              datos={filas}
              titulo="Tabla de alumnos"
              vacio={null}
            />
          </div>
          <ul className="overflow-hidden rounded-lg border border-borde bg-superficie lg:hidden">
            {filas.map((a) => (
              <li
                key={a.codigo}
                className="flex flex-col gap-1 border-atenuado border-t px-4 py-3 first:border-t-0"
              >
                <span className="flex items-baseline justify-between gap-3">
                  <span className="min-w-0 font-semibold text-15">
                    {a.nombre}
                  </span>
                  <span className="flex flex-none items-baseline gap-2 text-14 text-texto-2">
                    <span aria-hidden="true">Prom</span>
                    <span className="sr-only">Promedio</span>
                    <span className="font-bold text-16 tabular-nums">
                      <Nota valor={a.promedio} />
                    </span>
                  </span>
                </span>
                <span className="grid grid-cols-4 gap-2 text-14 text-texto-2 tabular-nums">
                  {[0, 1, 2, 3].map((i) => (
                    <span key={i}>
                      U{i + 1}{' '}
                      <span className="font-bold text-15">
                        <Nota valor={a.unidades[i]?.nota ?? null} />
                      </span>
                    </span>
                  ))}
                </span>
                <span className="text-14 text-texto-2 tabular-nums">
                  {a.codigo} · {textoFaltas(a.faltas)} · {a.asistencia} %
                  asistencia
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}
