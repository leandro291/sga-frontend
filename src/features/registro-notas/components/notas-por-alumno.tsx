import { useEffect, useId, useRef, useState } from 'react'
import { foco } from '@/utils/estilos'
import { textoDia } from '@/utils/fecha'
import { claseNota, NOTA_MINIMA } from '@/utils/notas'
import { useGuardarNotas } from '../api/use-notas'
import { textoFormula } from '../utils/formula'
import {
  type Borrador,
  cambiosDe,
  clave,
  esNota,
  etiqueta,
  pendientesDe,
  type Registro,
  textoNota,
} from '../utils/notas'
import { promediosPrevios } from '../utils/promedio'

type Filtro = 'todos' | 'sin' | 'err'

/** El botón «Publicar Unidad N» y, si no se puede, por qué. */
export type Publicacion = {
  texto: string
  puede: boolean
  motivo?: string
  /** `id` del texto del motivo en esta pantalla (celular), para `aria-describedby`. */
  idMotivo: string
  alPulsar: () => void
}

/**
 * Una nota de solo lectura; el estado va también como texto para lectores de pantalla.
 * `provisional`: la calculó este navegador mientras se escribe y aún no la confirma el servidor.
 */
function NotaFija({
  nota,
  negrita,
  provisional,
}: {
  nota: number | null
  negrita?: boolean
  provisional?: boolean
}) {
  const valor = (
    <span
      className={`${claseNota(nota)} ${negrita ? 'font-bold' : 'font-semibold'}`}
    >
      {nota === null ? '—' : textoNota(nota)}
      {nota === null && <span className="sr-only">Sin registrar</span>}
      {nota !== null && nota < NOTA_MINIMA && (
        <span className="sr-only"> (desaprobada)</span>
      )}
    </span>
  )
  if (!provisional) return valor
  return (
    <span className="inline-flex flex-col items-center gap-px">
      {valor}
      <span className="font-medium text-13 text-dorado-texto">
        Provisional
        <span className="sr-only"> hasta guardar las notas</span>
      </span>
    </span>
  )
}

/** La pestaña «Notas por alumno»: la tabla de la sección, con las evaluaciones abiertas editables. */
export function NotasPorAlumno({
  seccionId,
  registro,
  borrador,
  alEscribir,
  alGuardado,
  alVerFormula,
  excel,
  publicacion,
  publicada,
  errorPublicar,
}: {
  seccionId: number
  registro: Registro
  borrador: Borrador
  alEscribir: (clave: string, texto: string) => void
  alGuardado: () => void
  alVerFormula: () => void
  /** Solo en el celular: en escritorio el botón va en la banda. */
  excel: { alPulsar: () => void; ocupado: boolean }
  /** En escritorio el botón está en la banda; aquí solo el del celular y el motivo. */
  publicacion?: Publicacion
  /** Se acaba de publicar la unidad: el aviso lo celebra. */
  publicada: boolean
  errorPublicar: Error | null
}) {
  const id = useId()
  const guardar = useGuardarNotas(seccionId)
  // Al publicar, el botón desaparece: el foco pasa al aviso para no quedarse en `body`.
  const avisoRef = useRef<HTMLParagraphElement>(null)
  useEffect(() => {
    if (publicada) avisoRef.current?.focus()
  }, [publicada])
  const [filtro, setFiltro] = useState<Filtro>('todos')

  const editables = registro.evaluaciones.filter((e) => e.editable)
  const { celdas, invalidos } = cambiosDe(registro, borrador)
  const previos = promediosPrevios(registro, { celdas, invalidos })
  const pendientes = pendientesDe(registro, borrador)
  const quieta = guardar.isPending
  const puedeGuardar = !quieta && celdas.length > 0 && invalidos.size === 0
  const filas = registro.alumnos.filter((a) =>
    filtro === 'sin'
      ? pendientes.alumnos.has(a.detalle_id)
      : filtro === 'err'
        ? invalidos.has(a.detalle_id)
        : true,
  )

  const plazo = registro.unidades.find(
    (u) => u.numero === editables[0]?.unidad,
  )?.limite
  const faltan = editables
    .filter((e) => pendientes.porCodigo.get(e.codigo))
    .map((e) => `${etiqueta(e.codigo)}: ${pendientes.porCodigo.get(e.codigo)}`)
    .join(' · ')
  const alumnosVen =
    registro.alumnos.length === 1
      ? 'Tu alumno ya las ve'
      : `Tus ${registro.alumnos.length} alumnos ya las ven`
  const [aviso, colorAviso] = publicada
    ? [
        `Publicaste las notas. ${alumnosVen} en su Registro de Calificaciones.`,
        'bg-exito-suave text-exito',
      ]
    : !editables.length
      ? [
          'Las unidades publicadas o vencidas no se pueden cambiar.',
          'bg-atenuado text-texto-2',
        ]
      : invalidos.size
        ? [
            `Hay ${invalidos.size} ${invalidos.size > 1 ? 'alumnos con notas fuera' : 'alumno con una nota fuera'} de rango (0 a 20).`,
            'bg-peligro-suave text-peligro',
          ]
        : pendientes.alumnos.size
          ? [
              `Faltan notas por registrar (${faltan}).${plazo ? ` Plazo: ${textoDia(plazo)}.` : ''}`,
              'bg-accion-suave text-marino-2',
            ]
          : ['Notas completas.', 'bg-dorado-suave text-dorado-texto']

  const [estado, colorEstado] = invalidos.size
    ? ['Corrige las notas fuera de rango para guardar.', 'text-peligro']
    : celdas.length
      ? [
          'Cambios sin guardar. El PROM FINAL de esas filas es provisional.',
          'text-dorado-texto',
        ]
      : guardar.isSuccess
        ? ['Notas guardadas.', 'text-exito']
        : ['Sin cambios por guardar.', 'text-texto-2']

  const chips: [Filtro, string, number][] = [
    ['todos', 'Todos', registro.alumnos.length],
    ['sin', 'Con notas pendientes', pendientes.alumnos.size],
    ['err', 'Por revisar', invalidos.size],
  ]

  return (
    <form
      noValidate
      onSubmit={(evento) => {
        evento.preventDefault()
        if (!puedeGuardar) return
        guardar.reset()
        guardar.mutate(celdas, { onSuccess: alGuardado })
      }}
      className="flex flex-col"
    >
      <p
        ref={avisoRef}
        tabIndex={-1}
        role="status"
        className={`m-4 mb-0 rounded-md px-4.5 py-4 text-15 leading-6 lg:mx-5.5 lg:mt-5.5 ${foco} ${colorAviso}`}
      >
        {aviso}
      </p>

      <div className="m-4 mb-0 flex flex-wrap items-center gap-x-4.5 gap-y-2.5 rounded-md bg-dorado-suave px-4.5 py-3.5 lg:mx-5.5">
        <span className="font-semibold text-13 text-dorado-texto uppercase tracking-wider">
          Fórmula
        </span>
        <span className="font-semibold text-15 tabular-nums">
          PROM FINAL ={' '}
          {textoFormula(
            registro.evaluaciones.map((e) => ({
              codigo: e.codigo,
              peso: String(e.peso),
            })),
          )}
        </span>
        <span className="flex-1" />
        <button
          type="button"
          onClick={alVerFormula}
          className={`h-11 rounded-md border border-accion bg-superficie px-4.5 font-semibold text-15 text-marino-2 ${foco}`}
        >
          {editables.length ? 'Editar fórmula' : 'Ver fórmula'}
        </button>
      </div>

      <fieldset className="m-0 flex min-w-0 flex-wrap gap-2 border-0 p-4 lg:px-5.5">
        <legend className="sr-only">Filtrar alumnos</legend>
        {chips.map(([valor, texto, n]) => (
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
            {texto} <span className="font-medium tabular-nums">{n}</span>
          </button>
        ))}
      </fieldset>

      <div className="overflow-x-auto border-atenuado border-t">
        <table className="w-full min-w-3xl border-collapse text-15">
          <caption className="sr-only">Notas por alumno</caption>
          <thead>
            <tr className="bg-accion-suave text-left text-marino">
              <th
                scope="col"
                className="w-10 py-3 pr-3.5 pl-4 font-semibold lg:pl-5.5"
              >
                N.º
              </th>
              <th scope="col" className="px-3.5 py-3 font-semibold">
                Código
              </th>
              <th scope="col" className="px-3.5 py-3 font-semibold">
                Apellidos y nombres
              </th>
              {registro.evaluaciones.map((e) => (
                <th
                  key={e.codigo}
                  scope="col"
                  className="px-3.5 py-2 text-center font-semibold"
                >
                  <span className="flex flex-col items-center gap-px whitespace-nowrap">
                    {etiqueta(e.codigo)}
                    <span className="font-medium text-13 text-texto-2 tabular-nums">
                      {e.peso} %
                    </span>
                  </span>
                </th>
              ))}
              <th scope="col" className="px-3.5 py-3 text-center font-semibold">
                PROM FINAL
              </th>
            </tr>
          </thead>
          <tbody>
            {filas.map((a) => {
              const malo = invalidos.has(a.detalle_id)
              return (
                <tr
                  key={a.detalle_id}
                  className={`border-atenuado border-t ${malo ? 'bg-peligro-suave' : ''}`}
                >
                  <td className="py-2 pr-3.5 pl-4 text-texto-2 tabular-nums lg:pl-5.5">
                    {registro.alumnos.indexOf(a) + 1}
                  </td>
                  <td className="px-3.5 tabular-nums">{a.codigo}</td>
                  <td className="px-3.5 font-medium">{a.nombre}</td>
                  {registro.evaluaciones.map((e) => {
                    const k = clave(a.detalle_id, e.codigo)
                    const guardada = a.notas[e.codigo] ?? null
                    if (!e.editable)
                      return (
                        <td
                          key={e.codigo}
                          className="px-3.5 py-2 text-center tabular-nums"
                        >
                          <NotaFija nota={guardada} />
                        </td>
                      )
                    const texto = borrador[k] ?? textoNota(guardada)
                    const invalida = texto.trim() !== '' && !esNota(texto)
                    return (
                      <td key={e.codigo} className="px-3.5 py-1.5 text-center">
                        <span className="inline-flex flex-col items-center gap-0.5">
                          <input
                            inputMode="decimal"
                            autoComplete="off"
                            maxLength={5}
                            value={texto}
                            readOnly={quieta}
                            onChange={(ev) => alEscribir(k, ev.target.value)}
                            aria-label={`${e.nombre} de ${a.nombre}`}
                            aria-invalid={invalida}
                            aria-describedby={
                              invalida ? `${id}-${k}` : undefined
                            }
                            className={`h-11 w-20 rounded-md border bg-superficie px-2 text-center font-semibold text-16 tabular-nums lg:text-15 ${foco} ${
                              invalida
                                ? 'border-2 border-peligro text-texto'
                                : texto.trim() === ''
                                  ? 'border-borde-campo border-dashed text-texto'
                                  : `border-borde-campo ${claseNota(Number(texto.replace(',', '.')))}`
                            }`}
                          />
                          {invalida && (
                            <span
                              id={`${id}-${k}`}
                              className="font-semibold text-13 text-peligro"
                            >
                              De 0 a 20
                              <span className="sr-only">
                                , hasta 2 decimales
                              </span>
                            </span>
                          )}
                        </span>
                      </td>
                    )
                  })}
                  <td className="px-3.5 text-center tabular-nums">
                    {previos.has(a.detalle_id) ? (
                      <NotaFija
                        nota={previos.get(a.detalle_id) ?? null}
                        negrita
                        provisional
                      />
                    ) : (
                      <NotaFija nota={a.prom_final} negrita />
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {!filas.length && (
        <p className="border-atenuado border-t px-4 py-7 text-15 text-texto-2 lg:px-5.5">
          {filtro === 'err'
            ? 'No hay notas por revisar.'
            : filtro === 'sin'
              ? 'Todos los alumnos tienen sus notas completas.'
              : 'Esta sección no tiene alumnos.'}
        </p>
      )}

      <div className="flex flex-col gap-3 border-atenuado border-t p-4 lg:px-5.5">
        <p role="status" className={`font-medium text-15 ${colorEstado}`}>
          {estado}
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
            Guardar notas
          </button>
          <button
            type="button"
            aria-disabled={excel.ocupado}
            onClick={() => {
              if (!excel.ocupado) excel.alPulsar()
            }}
            className={`h-11 rounded-md border border-borde-campo bg-superficie px-5.5 font-semibold text-15 text-texto lg:hidden max-lg:w-full ${foco}`}
          >
            Exportar a Excel
          </button>
          {publicacion && (
            <button
              type="button"
              aria-disabled={!publicacion.puede}
              aria-describedby={
                publicacion.motivo ? publicacion.idMotivo : undefined
              }
              onClick={publicacion.alPulsar}
              className={`h-11 rounded-md border border-resalte bg-resalte px-5.5 font-semibold text-15 text-marino aria-disabled:border-borde-campo aria-disabled:bg-superficie aria-disabled:text-texto-2 lg:hidden max-lg:w-full ${foco}`}
            >
              {publicacion.texto}
            </button>
          )}
        </div>
        {publicacion?.motivo && (
          <p
            id={publicacion.idMotivo}
            className="text-15 text-texto-2 lg:hidden"
          >
            {publicacion.motivo}
          </p>
        )}
        {errorPublicar && (
          <p role="alert" className="font-semibold text-15 text-peligro">
            {typeof errorPublicar.cause === 'number'
              ? errorPublicar.message
              : 'No se pudo conectar con la API.'}
          </p>
        )}
      </div>
    </form>
  )
}
