import { type ReactNode, useId, useState } from 'react'
import { ChipEstado } from '@/components/chip-estado'
import { foco } from '@/utils/estilos'
import {
  type Alumno,
  LETRAS,
  MARCAS,
  type Marca,
  sinMarcar,
  totales,
} from '../utils/asistencia'

type Filtro = 'todos' | 'sin'

// 40 px en la tabla; en el celular, 44 px a lo ancho de la tarjeta.
const RADIO =
  'flex h-11 items-center justify-center rounded-md border border-borde-campo bg-superficie font-bold text-15 peer-checked:text-superficie peer-enabled:cursor-pointer peer-focus-visible:outline-2 peer-focus-visible:outline-accion peer-focus-visible:outline-offset-2 pointer-coarse:motion-safe:transition-[scale] pointer-coarse:motion-safe:duration-160 pointer-coarse:motion-safe:ease-out pointer-coarse:motion-safe:peer-enabled:active:scale-97 lg:h-10 lg:w-10'

/** El `radiogroup` A/T/F/J de un alumno: radios nativos (flechas y espacio). */
function Radios({
  alumno,
  grupo,
  desactivado,
  alMarcar,
}: {
  alumno: Alumno
  /** `name` único: la tabla y las tarjetas están a la vez en el DOM. */
  grupo: string
  desactivado: boolean
  alMarcar: (marca: Marca) => void
}) {
  return (
    <div
      role="radiogroup"
      aria-label={`Asistencia de ${alumno.nombre}`}
      className={`grid grid-cols-4 gap-2 lg:flex lg:gap-1.5 ${desactivado && !alumno.estado ? 'opacity-50' : ''}`}
    >
      {LETRAS.map((letra) => (
        <label key={letra} className="relative">
          <input
            type="radio"
            // `scroll-mb`: el botón fijo del celular no debe tapar el foco.
            className="peer sr-only max-lg:scroll-mb-24"
            name={grupo}
            value={letra}
            checked={alumno.estado === letra}
            disabled={desactivado}
            onChange={() => alMarcar(letra)}
          />
          <span className={`${RADIO} ${MARCAS[letra].clases}`}>
            {letra} <span className="sr-only">{MARCAS[letra].texto}</span>
          </span>
        </label>
      ))}
    </div>
  )
}

const inhabilitado = <ChipEstado tono="peligro">Inhabilitado</ChipEstado>

/**
 * «Lista de alumnos» de una sesión: en escritorio, filtros, totales y tabla; en el
 * celular, una tarjeta por alumno. Se monta con `key` por sesión.
 */
export function ListaAsistencia({
  alumnos,
  editable,
  ocupada,
  alMarcar,
  alMarcarFaltantes,
  acciones,
}: {
  alumnos: Alumno[]
  /** Sesión pendiente o en modificación; si no, todo va de solo lectura. */
  editable: boolean
  /** Guardando. */
  ocupada: boolean
  alMarcar: (detalle: number, marca: Marca) => void
  alMarcarFaltantes: () => void
  /** Modificar, guardar y cancelar, en la barra de la tabla (escritorio). */
  acciones: ReactNode
}) {
  const id = useId()
  const [filtro, setFiltro] = useState<Filtro>('todos')
  // La fila con el foco no sale de «Sin marcar» al marcarla: se puede elegir con flechas.
  const [enFoco, setEnFoco] = useState<number>()

  const sin = sinMarcar(alumnos).length
  const n = totales(alumnos)
  const filas =
    filtro === 'sin'
      ? alumnos.filter((a) => !a.estado || a.detalle_id === enFoco)
      : alumnos
  const desactivado = !editable || ocupada
  const puedeMarcar = !desactivado && sin > 0

  const conFoco = (detalle: number) => ({
    onFocus: () => setEnFoco(detalle),
    onBlur: (e: React.FocusEvent) => {
      if (!e.currentTarget.contains(e.relatedTarget)) setEnFoco(undefined)
    },
  })
  const radios = (a: Alumno, donde: string) => (
    <Radios
      alumno={a}
      grupo={`${id}-${donde}-${a.detalle_id}`}
      desactivado={desactivado}
      alMarcar={(marca) => alMarcar(a.detalle_id, marca)}
    />
  )
  const chips: [Filtro, string, number][] = [
    ['todos', 'Todos', alumnos.length],
    ['sin', 'Sin marcar', sin],
  ]
  const vacio = alumnos.length
    ? 'Todos los alumnos están marcados.'
    : 'Esta sesión no tiene alumnos.'

  return (
    <section
      aria-labelledby={`${id}-titulo`}
      className="flex flex-col max-lg:gap-4 max-lg:px-4 lg:overflow-hidden lg:rounded-lg lg:border lg:border-borde lg:bg-superficie"
    >
      <div className="border-borde border-b px-4 max-lg:sr-only">
        <h2
          id={`${id}-titulo`}
          className="inline-flex h-13 items-center border-resalte border-b-3 px-4 font-semibold text-16 text-marino"
        >
          Lista de alumnos
        </h2>
      </div>

      <div
        className={`flex flex-wrap items-center gap-x-5.5 gap-y-3.5 lg:border-atenuado lg:border-b lg:px-5.5 lg:py-4 ${editable ? '' : 'max-lg:hidden'}`}
      >
        <fieldset className="m-0 flex min-w-0 gap-2 border-0 p-0 max-lg:hidden">
          <legend className="sr-only">Filtrar alumnos</legend>
          {chips.map(([valor, texto, cuantos]) => (
            <button
              key={valor}
              type="button"
              aria-pressed={filtro === valor}
              onClick={() => setFiltro(valor)}
              className={`inline-flex h-11 items-center gap-2 rounded-2xl border px-4 font-semibold text-15 ${foco} ${
                filtro === valor
                  ? 'border-marino bg-marino text-fondo'
                  : 'border-borde-campo bg-superficie text-texto'
              }`}
            >
              {texto}{' '}
              <span className="font-medium tabular-nums">{cuantos}</span>
            </button>
          ))}
        </fieldset>
        {/* `aria-disabled` y no `disabled`: al marcar a todos no se pierde el foco. */}
        <button
          type="button"
          aria-disabled={!puedeMarcar}
          onClick={() => {
            if (puedeMarcar) alMarcarFaltantes()
          }}
          className={`h-11 rounded-md border border-accion bg-superficie px-4 font-semibold text-15 text-marino-2 aria-disabled:border-borde aria-disabled:text-texto-2 max-lg:w-full ${foco}`}
        >
          Marcar los que faltan como Asistió
        </button>
        {acciones}
        <ul
          aria-label="Totales de la sesión"
          className="ml-auto flex flex-wrap gap-x-4.5 gap-y-1.5 text-15 text-texto-2 max-lg:hidden"
        >
          {LETRAS.map((letra) => (
            <li key={letra}>
              <b>{letra}</b> {MARCAS[letra].texto}{' '}
              <b className="text-texto tabular-nums">{n[letra]}</b>
            </li>
          ))}
        </ul>
      </div>

      <div className="overflow-x-auto max-lg:hidden">
        <table className="w-full min-w-180 border-collapse text-15">
          <caption className="sr-only">Asistencia de la sesión</caption>
          <thead>
            <tr className="bg-accion-suave text-left text-marino">
              <th scope="col" className="w-10 py-3 pr-3.5 pl-5.5 font-semibold">
                N.º
              </th>
              <th scope="col" className="px-3.5 py-3 font-semibold">
                Código
              </th>
              <th scope="col" className="px-3.5 py-3 font-semibold">
                Apellidos y nombres
              </th>
              <th scope="col" className="px-3.5 py-3 text-center font-semibold">
                Faltas en el curso
              </th>
              <th scope="col" className="py-3 pr-5.5 pl-3.5 font-semibold">
                Asistencia de la sesión
              </th>
            </tr>
          </thead>
          <tbody>
            {filas.map((a) => (
              <tr
                key={a.detalle_id}
                {...conFoco(a.detalle_id)}
                className="border-atenuado border-t"
              >
                <td className="py-1.5 pr-3.5 pl-5.5 text-texto-2 tabular-nums">
                  {alumnos.indexOf(a) + 1}
                </td>
                <td className="px-3.5 tabular-nums">{a.codigo}</td>
                <td className="px-3.5 font-medium">
                  <span className="flex flex-wrap items-center gap-2">
                    {a.nombre}
                    {a.inhabilitado && inhabilitado}
                  </span>
                </td>
                <td className="px-3.5 text-center tabular-nums">
                  {a.faltas} de {a.programadas}
                </td>
                <td className="py-1.5 pr-5.5 pl-3.5">{radios(a, 't')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {filas.length > 0 && (
        <ul
          aria-label="Alumnos"
          className="overflow-hidden rounded-lg border border-borde bg-superficie lg:hidden"
        >
          {filas.map((a) => (
            <li
              key={a.detalle_id}
              {...conFoco(a.detalle_id)}
              className="flex flex-col gap-2 border-atenuado border-t px-4 py-3 first:border-t-0"
            >
              <div className="flex items-baseline justify-between gap-2">
                <p className="flex flex-wrap items-center gap-2 font-semibold text-15">
                  {a.nombre}
                  {a.inhabilitado && inhabilitado}
                </p>
                <p className="flex-none text-14 text-texto-2 tabular-nums">
                  {a.faltas} de {a.programadas} faltas
                </p>
              </div>
              {radios(a, 'c')}
            </li>
          ))}
        </ul>
      )}
      {!filas.length && (
        <p className="border-atenuado py-4 text-15 text-texto-2 lg:border-t lg:px-5.5 lg:py-7">
          {vacio}
        </p>
      )}
    </section>
  )
}
