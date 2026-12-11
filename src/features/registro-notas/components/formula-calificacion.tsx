import { useId, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Cargando, ErrorCarga } from '@/components/estados'
import type { components } from '@/lib/api/schema'
import { foco } from '@/utils/estilos'
import { useFormula, useGuardarFormula } from '../api/use-formula'
import { esPeso, type Fila, sumaDe, textoFormula } from '../utils/formula'

type Formula = components['schemas']['Formula']

/** El bloque «Fórmula de calificación» de una sección: se monta con `key` por sección. */
export function FormulaCalificacion({ seccionId }: { seccionId: number }) {
  const { data, isPending, refetch } = useFormula(seccionId)
  const titulo = useId()
  return (
    <section
      aria-labelledby={titulo}
      className="overflow-hidden rounded-lg border border-borde bg-superficie"
    >
      <h2
        id={titulo}
        className="flex min-h-13 items-center border-borde border-b px-4 font-semibold text-16 text-marino lg:px-5.5"
      >
        Fórmula de calificación
      </h2>
      {isPending ? (
        <Cargando />
      ) : !data ? (
        <ErrorCarga
          mensaje="No se pudo cargar la fórmula."
          alReintentar={() => refetch()}
        />
      ) : (
        <Editor seccionId={seccionId} formula={data} />
      )}
    </section>
  )
}

function Editor({
  seccionId,
  formula,
}: {
  seccionId: number
  formula: Formula
}) {
  const guardar = useGuardarFormula(seccionId)
  // Sin borrador, la pantalla muestra lo guardado en el servidor.
  const [borrador, setBorrador] = useState<Fila[]>()
  const [codigoElegido, setCodigoElegido] = useState('')
  const selector = useRef<HTMLSelectElement>(null)
  const id = useId()

  const guardadas = new Map(formula.evaluaciones.map((e) => [e.codigo, e]))
  const nombres = new Map(
    [...formula.evaluaciones, ...formula.disponibles].map((e) => [
      e.codigo,
      e.nombre,
    ]),
  )
  const vigente = formula.evaluaciones.map((e) => ({
    codigo: e.codigo,
    peso: String(e.peso),
  }))
  const agregables = new Set(formula.disponibles.map((e) => e.codigo))
  // Lo cerrado mientras se editaba sale como está guardado (lo quitado vuelve,
  // lo agregado se va); lo abierto, como esté en el borrador.
  const filas =
    formula.bloqueada || !borrador
      ? vigente
      : [
          ...formula.evaluaciones.flatMap((e) =>
            e.bloqueada
              ? [{ codigo: e.codigo, peso: String(e.peso) }]
              : borrador.filter((f) => f.codigo === e.codigo),
          ),
          ...borrador.filter((f) => agregables.has(f.codigo)),
        ]
  // Lo que se puede agregar: lo quitado sin guardar y lo que ofrece el servidor.
  const libres = [
    ...formula.evaluaciones.filter((e) => !e.obligatoria && !e.bloqueada),
    ...formula.disponibles,
  ].filter((e) => !filas.some((f) => f.codigo === e.codigo))
  const elegida = libres.find((e) => e.codigo === codigoElegido) ?? libres[0]

  const suma = sumaDe(filas)
  const sinPeso = filas.filter((f) => !esPeso(f.peso))
  const hayCambios =
    filas.length !== vigente.length ||
    filas.some((f) => guardadas.get(f.codigo)?.peso !== Number(f.peso))
  const quieta = formula.bloqueada || guardar.isPending
  const puedeGuardar = !quieta && suma === 100 && hayCambios
  // La original es 4 × 25 %: no se puede si una unidad cerrada tiene otra cosa.
  const sinOriginal = formula.evaluaciones.some(
    (e) => e.bloqueada && !(e.obligatoria && e.peso === 25),
  )

  const [mensaje, color] = formula.bloqueada
    ? ['Notas publicadas: fórmula bloqueada.', 'text-texto-2']
    : sinPeso.length
      ? [
          `Falta el peso (1 a 100) de: ${sinPeso.map((f) => nombres.get(f.codigo)).join(', ')}.`,
          'text-peligro',
        ]
      : suma !== 100
        ? [`Los pesos suman ${suma} %; deben sumar 100 %.`, 'text-peligro']
        : hayCambios
          ? ['Cambios sin guardar.', 'text-dorado-texto']
          : guardar.isSuccess
            ? ['Fórmula guardada.', 'text-exito']
            : ['Fórmula vigente.', 'text-texto-2']

  function editar(nuevas: Fila[]) {
    guardar.reset()
    setBorrador(nuevas)
  }

  // El control pulsado cambia o desaparece: el foco pasa a donde se sigue.
  function agregar(codigo: string) {
    flushSync(() => editar([...filas, { codigo, peso: '' }]))
    document.getElementById(`${id}-${codigo}`)?.focus()
  }

  function quitar(codigo: string) {
    flushSync(() => editar(filas.filter((f) => f.codigo !== codigo)))
    selector.current?.focus()
  }

  return (
    <form
      noValidate
      onSubmit={(evento) => {
        evento.preventDefault()
        if (!puedeGuardar) return
        guardar.mutate(
          filas.map((f) => ({ codigo: f.codigo, peso: Number(f.peso) })),
          { onSuccess: () => setBorrador(undefined) },
        )
      }}
      className="flex flex-col gap-4.5 p-4 lg:p-5.5"
    >
      <table className="w-full text-15">
        <caption className="sr-only">Evaluaciones y sus pesos</caption>
        <thead>
          <tr className="bg-accion-suave text-left text-marino">
            <th scope="col" className="px-4 py-3 font-semibold max-lg:hidden">
              Código
            </th>
            <th scope="col" className="px-2 py-3 font-semibold lg:px-4">
              Evaluación
            </th>
            <th
              scope="col"
              className="px-2 py-3 text-right font-semibold lg:px-4"
            >
              Peso
            </th>
            <th scope="col" className="lg:px-4">
              <span className="sr-only">Acciones</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {filas.map((fila) => {
            const guardada = guardadas.get(fila.codigo)
            const nombre = nombres.get(fila.codigo)
            const cerrada = guardada?.bloqueada ?? false
            return (
              <tr key={fila.codigo} className="border-atenuado border-t">
                <td className="px-4 font-semibold text-marino-2 tabular-nums max-lg:hidden">
                  {fila.codigo}
                </td>
                <td className="px-2 py-2 lg:px-4">
                  <span className="block font-semibold text-13 text-marino-2 tabular-nums lg:hidden">
                    {fila.codigo}
                  </span>
                  {nombre}
                  {!guardada && (
                    <span className="ml-2.5 inline-flex h-5.5 items-center rounded-md bg-dorado-suave px-2.5 font-semibold text-13 text-dorado-texto">
                      Nueva
                    </span>
                  )}
                </td>
                <td className="px-2 py-2 text-right lg:px-4">
                  <span className="inline-flex items-center gap-1.5">
                    <input
                      id={`${id}-${fila.codigo}`}
                      inputMode="numeric"
                      autoComplete="off"
                      maxLength={3}
                      value={fila.peso}
                      disabled={formula.bloqueada || cerrada}
                      readOnly={guardar.isPending}
                      onChange={(e) =>
                        editar(
                          filas.map((f) =>
                            f.codigo === fila.codigo
                              ? { ...f, peso: e.target.value }
                              : f,
                          ),
                        )
                      }
                      aria-label={`Peso de ${nombre}, en porcentaje`}
                      aria-invalid={!esPeso(fila.peso)}
                      aria-describedby={`${id}-estado`}
                      className={`h-11 w-14 rounded-md border border-borde-campo bg-superficie px-2 text-right font-semibold text-16 text-texto tabular-nums disabled:border-borde disabled:bg-atenuado disabled:text-texto-2 aria-invalid:border-2 aria-invalid:border-peligro lg:w-16 lg:px-3.5 lg:text-15 ${foco}`}
                    />
                    <span aria-hidden="true" className="text-texto-2">
                      %
                    </span>
                  </span>
                </td>
                <td className="text-right lg:px-4">
                  {!formula.bloqueada && !cerrada && !guardada?.obligatoria && (
                    <button
                      type="button"
                      aria-label={`Quitar ${nombre}`}
                      disabled={quieta}
                      onClick={() => quitar(fila.codigo)}
                      className={`h-11 rounded-md px-2 font-semibold text-15 text-peligro lg:px-3.5 ${foco}`}
                    >
                      Quitar
                    </button>
                  )}
                </td>
              </tr>
            )
          })}
        </tbody>
        <tfoot>
          <tr className="border-borde border-t-2">
            <th
              scope="row"
              colSpan={2}
              className="px-4 py-3.5 text-left font-semibold max-lg:hidden"
            >
              Suma
            </th>
            <th
              scope="row"
              className="px-2 py-3.5 text-left font-semibold lg:hidden"
            >
              Suma
            </th>
            <td
              className={`px-2 py-3.5 text-right font-bold tabular-nums lg:px-4 ${suma === 100 ? 'text-exito' : 'text-peligro'}`}
            >
              {suma ?? '—'} %
            </td>
            <td />
          </tr>
        </tfoot>
      </table>

      {!formula.bloqueada && formula.evaluaciones.some((e) => e.bloqueada) && (
        <p className="text-15 text-texto-2">
          Las unidades publicadas o vencidas no se pueden cambiar.
        </p>
      )}

      {!formula.bloqueada && elegida && (
        <div className="flex flex-wrap items-end gap-2.5 rounded-md border border-borde-campo border-dashed p-4">
          <div className="flex min-w-0 flex-1 basis-56 flex-col gap-1.5">
            <label htmlFor={`${id}-agregar`} className="text-13 text-texto-2">
              Agregar evaluación
            </label>
            <select
              ref={selector}
              id={`${id}-agregar`}
              value={elegida.codigo}
              disabled={quieta}
              onChange={(e) => setCodigoElegido(e.target.value)}
              className={`h-11 w-full rounded-md border border-borde-campo bg-superficie px-3 text-16 text-texto lg:text-15 ${foco}`}
            >
              {libres.map((e) => (
                <option key={e.codigo} value={e.codigo}>
                  {e.nombre}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            disabled={quieta}
            onClick={() => agregar(elegida.codigo)}
            className={`flex h-11 items-center gap-2 rounded-md border border-accion bg-superficie px-4.5 font-semibold text-15 text-marino-2 max-lg:w-full max-lg:justify-center ${foco}`}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M12 5v14M5 12h14" />
            </svg>
            Agregar
          </button>
        </div>
      )}

      <div className="flex flex-col gap-1.5 rounded-md border border-borde bg-fondo px-4.5 py-4">
        <span className="text-13 text-texto-2">Vista previa</span>
        <span className="font-semibold text-15 tabular-nums">
          PROM FINAL ={' '}
          {suma === 100 ? textoFormula(filas) : 'completa los pesos'}
        </span>
      </div>

      <p
        id={`${id}-estado`}
        role="status"
        className={`font-medium text-15 ${color}`}
      >
        {mensaje}
      </p>
      {guardar.error && (
        <p role="alert" className="font-semibold text-15 text-peligro">
          {/* Con código HTTP es el texto del servidor; sin él, no hubo respuesta. */}
          {typeof guardar.error.cause === 'number'
            ? guardar.error.message
            : 'No se pudo conectar con la API.'}
        </p>
      )}

      <div className="flex flex-wrap gap-2.5">
        {/* aria-disabled y no `disabled`: el foco no se pierde al guardar. El envío lo frena `onSubmit`. */}
        <button
          type="submit"
          aria-disabled={!puedeGuardar}
          className={`h-11 rounded-md bg-accion px-5.5 font-semibold text-15 text-superficie aria-disabled:bg-atenuado aria-disabled:text-texto-2 max-lg:w-full ${foco}`}
        >
          Guardar fórmula
        </button>
        <button
          type="button"
          disabled={quieta || sinOriginal}
          onClick={() =>
            editar(
              formula.evaluaciones
                .filter((e) => e.obligatoria)
                .map((e) => ({ codigo: e.codigo, peso: '25' })),
            )
          }
          className={`h-11 rounded-md border border-borde-campo bg-superficie px-5.5 font-semibold text-15 text-texto disabled:text-texto-2 max-lg:w-full ${foco}`}
        >
          Volver a la fórmula original
        </button>
      </div>
    </form>
  )
}
