import { Link } from '@tanstack/react-router'
import { useId, useMemo, useRef } from 'react'
import { ChipEstado } from '@/components/chip-estado'
import { type ColumnaTabla, Tabla } from '@/components/tabla'
import type { components } from '@/lib/api/schema'
import { textoAula, textoHora } from '@/utils/horario'
import { fechaNumerica, rangoCorto } from '../utils/formato'

type Periodo = components['schemas']['PeriodoCursado']
type Curso = components['schemas']['CursoCursado']

const ESTADOS = {
  en_curso: {
    tono: 'en-curso',
    texto: 'En curso',
    opcion: 'Actual',
    resumen: 'periodo en curso',
  },
  finalizado: {
    tono: 'exito',
    texto: 'Finalizado',
    opcion: 'Finalizado',
    resumen: 'periodo terminado',
  },
} as const

// Sin `cn`: un `text-15` le quitaría el color al `text-*`.
const FOCO =
  'focus-visible:outline-2 focus-visible:outline-accion focus-visible:outline-offset-2'

const aMaterial = (curso: Curso) => ({
  to: '/material' as const,
  search: { curso: curso.codigo },
})

const aNotas = (periodo: Periodo, curso: Curso) => ({
  to: '/calificaciones' as const,
  search: { periodo: periodo.codigo, curso: curso.codigo },
})

const aAsistencia = (curso: Curso) => ({
  to: '/asistencia' as const,
  search: { curso: curso.codigo },
})

const enlaceExterno = (href: string) => ({
  href,
  target: '_blank',
  rel: 'noopener noreferrer',
})

function columnasDe(periodo: Periodo): ColumnaTabla<Curso>[] {
  const fechas = `${fechaNumerica(periodo.inicio)} – ${fechaNumerica(periodo.fin)}`
  const estado = ESTADOS[periodo.estado]
  return [
    {
      id: 'curso',
      header: 'Curso',
      cell: ({ row }) => {
        const curso = row.original
        const nombre = (
          <span>
            <span className="font-semibold text-marino-2 tabular-nums">
              {curso.codigo}
            </span>{' '}
            · {curso.nombre}
          </span>
        )
        // `Tabla` no parte líneas: nombre y docente sí, para que quepa en 1440 px.
        // Las notas son de todos los periodos; el material y la asistencia, solo del
        // periodo en curso.
        const notas = (
          <Link
            {...aNotas(periodo, curso)}
            aria-label={`Notas de ${curso.nombre}`}
            className={`inline-flex min-h-11 items-center rounded-sm font-semibold text-13 text-accion hover:text-marino-2 ${FOCO}`}
          >
            Notas
          </Link>
        )
        if (periodo.estado !== 'en_curso')
          return (
            <span className="flex flex-col items-start whitespace-normal py-1 font-medium">
              {nombre}
              {notas}
            </span>
          )
        return (
          <span className="flex flex-col items-start whitespace-normal py-1 font-medium">
            <Link
              {...aMaterial(curso)}
              className={`inline-flex min-h-11 items-center rounded-sm text-texto ${FOCO}`}
            >
              {nombre}
            </Link>
            <span className="flex flex-wrap gap-x-4">
              <Link
                {...aAsistencia(curso)}
                aria-label={`Asistencia de ${curso.nombre}`}
                className={`inline-flex min-h-11 items-center rounded-sm font-semibold text-13 text-accion hover:text-marino-2 ${FOCO}`}
              >
                Asistencia
              </Link>
              <Link
                {...aMaterial(curso)}
                aria-label={`Sílabo y material de ${curso.nombre}`}
                className={`inline-flex min-h-11 items-center rounded-sm font-semibold text-13 text-accion hover:text-marino-2 ${FOCO}`}
              >
                Sílabo y material
              </Link>
              {notas}
            </span>
          </span>
        )
      },
    },
    { accessorKey: 'seccion', header: 'Sección' },
    {
      id: 'fechas',
      header: 'Inicio – Fin',
      cell: () => <span className="text-texto-2 tabular-nums">{fechas}</span>,
    },
    {
      id: 'docente',
      header: 'Docente',
      cell: ({ row }) => (
        <span className="whitespace-normal">{row.original.docente}</span>
      ),
    },
    {
      id: 'horario',
      header: 'Horario',
      cell: ({ row }) =>
        row.original.horario.length ? (
          <ul className="flex flex-col gap-1 py-3 tabular-nums">
            {row.original.horario.map((b) => (
              <li key={`${b.dia}-${b.inicio}`}>
                {textoHora(b)} · {textoAula(b)}
              </li>
            ))}
          </ul>
        ) : (
          '—'
        ),
    },
    {
      id: 'estado',
      header: 'Estado',
      cell: () => <ChipEstado tono={estado.tono}>{estado.texto}</ChipEstado>,
    },
    {
      id: 'aula-virtual',
      header: 'Clase virtual',
      cell: ({ row }) =>
        row.original.enlace_clase ? (
          <a
            {...enlaceExterno(row.original.enlace_clase)}
            className={`inline-flex min-h-11 items-center rounded-sm font-semibold text-accion hover:text-marino-2 ${FOCO}`}
          >
            Entrar al aula virtual
          </a>
        ) : (
          <span className="text-texto-2">Sin enlace</span>
        ),
    },
  ]
}

/** Cursos del periodo elegido: tabla en escritorio, tarjetas en el celular. */
export function MisCursos({
  periodos,
  elegido,
  alElegir,
}: {
  periodos: Periodo[]
  elegido: Periodo
  alElegir: (codigo: string) => void
}) {
  const id = useId()
  const columnas = useMemo(() => columnasDe(elegido), [elegido])
  const n = elegido.cursos.length
  const cuantos = n === 1 ? '1 curso' : `${n} cursos`
  const estado = ESTADOS[elegido.estado]
  const actual = periodos.find((p) => p.estado === 'en_curso')
  const esActual = elegido.estado === 'en_curso'
  const selector = useRef<HTMLSelectElement>(null)

  return (
    <section
      aria-label="Mis cursos del periodo"
      className="lg:overflow-hidden lg:rounded-lg lg:border lg:border-borde lg:bg-superficie"
    >
      <div className="border-borde border-b bg-superficie px-4 py-3 lg:flex lg:flex-wrap lg:items-end lg:gap-x-7 lg:gap-y-4 lg:px-5.5 lg:py-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${id}-periodo`} className="text-13 text-texto-2">
            Periodo
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <select
              ref={selector}
              id={`${id}-periodo`}
              value={elegido.codigo}
              onChange={(e) => alElegir(e.target.value)}
              className={`h-11 min-w-48 rounded-md border border-borde-campo bg-superficie px-3 font-semibold text-16 text-texto tabular-nums max-lg:flex-1 ${FOCO}`}
            >
              {periodos.map((p) => (
                <option key={p.codigo} value={p.codigo}>
                  {p.codigo} · {ESTADOS[p.estado].opcion}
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
                  alElegir(actual.codigo)
                  // El botón desaparece: el foco pasa al desplegable.
                  selector.current?.focus()
                }}
                className={`h-11 rounded-md border border-borde-campo bg-superficie px-4 font-semibold text-15 text-accion hover:bg-accion-suave max-lg:w-full ${FOCO}`}
              >
                Volver al periodo actual
              </button>
            )}
          </div>
        </div>
        <p className="flex h-11 items-center text-15 text-texto-2 max-lg:hidden">
          {cuantos} · {estado.resumen}
        </p>
      </div>

      <div className="max-lg:hidden">
        <Tabla
          columnas={columnas}
          datos={elegido.cursos}
          titulo={`Cursos ${elegido.codigo}`}
          vacio={null}
        />
      </div>

      <div className="flex flex-col gap-4 px-4 pt-4 pb-6 lg:hidden">
        <div className="flex flex-col gap-1">
          <h2 className="font-bold text-18 text-marino">
            Cursos {elegido.codigo}
          </h2>
          <p className="text-14 text-texto-2">
            {cuantos} · {rangoCorto(elegido.inicio, elegido.fin)}
          </p>
        </div>
        {elegido.cursos.map((c) => (
          <article
            key={c.codigo}
            aria-labelledby={`${id}-${c.codigo}`}
            className="flex flex-col gap-3 rounded-lg border border-borde bg-superficie p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 flex-col gap-1">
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
              <ChipEstado tono={estado.tono}>{estado.texto}</ChipEstado>
            </div>
            <dl className="grid grid-cols-3 gap-x-4 gap-y-2 text-15">
              <dt className="text-texto-2">Docente</dt>
              <dd className="col-span-2 font-medium">{c.docente}</dd>
              {!c.enlace_clase && (
                <>
                  <dt className="text-texto-2">Clase virtual</dt>
                  <dd className="col-span-2 font-medium text-texto-2">
                    Sin enlace
                  </dd>
                </>
              )}
            </dl>
            <ul
              aria-label="Horario de clases"
              className="flex flex-col gap-2 border-atenuado border-t pt-3"
            >
              {c.horario.length ? (
                c.horario.map((b) => (
                  <li
                    key={`${b.dia}-${b.inicio}`}
                    className="flex flex-col gap-1"
                  >
                    <span className="font-semibold text-15 tabular-nums">
                      {textoHora(b)}
                    </span>
                    <span className="text-14 text-texto-2">{textoAula(b)}</span>
                  </li>
                ))
              ) : (
                <li className="text-15 text-texto-2">—</li>
              )}
            </ul>
            {c.enlace_clase && (
              <a
                {...enlaceExterno(c.enlace_clase)}
                className={`flex h-12 items-center justify-center rounded-md bg-accion font-semibold text-15 text-superficie hover:bg-marino-2 ${FOCO}`}
              >
                Entrar al aula virtual
              </a>
            )}
            {esActual && (
              <Link
                {...aAsistencia(c)}
                aria-label={`Asistencia de ${c.nombre}`}
                className={`flex min-h-11 items-center justify-center rounded-md border border-borde-campo font-semibold text-15 text-accion hover:bg-accion-suave ${FOCO}`}
              >
                Asistencia
              </Link>
            )}
            {esActual && (
              <Link
                {...aMaterial(c)}
                aria-label={`Sílabo y material de ${c.nombre}`}
                className={`flex min-h-11 items-center justify-center rounded-md border border-borde-campo font-semibold text-15 text-accion hover:bg-accion-suave ${FOCO}`}
              >
                Sílabo y material
              </Link>
            )}
            <Link
              {...aNotas(elegido, c)}
              aria-label={`Notas de ${c.nombre}`}
              className={`flex min-h-11 items-center justify-center rounded-md border border-borde-campo font-semibold text-15 text-accion hover:bg-accion-suave ${FOCO}`}
            >
              Notas
            </Link>
          </article>
        ))}
      </div>
    </section>
  )
}
