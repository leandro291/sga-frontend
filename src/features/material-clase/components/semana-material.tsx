import { useEffect, useRef, useState } from 'react'
import type { components } from '@/lib/api/schema'
import type { Edicion } from '../api/use-cambiar-material'
import { FOCO } from '../utils/clases'
import { type Fallar, rango } from '../utils/formato'
import { FormularioMaterial } from './formulario-material'
import { Icono } from './icono'
import { TarjetaMaterial } from './tarjeta-material'

type Semana = components['schemas']['SemanaDocente']

const PUNTOS = {
  pasada: 'bg-marino',
  actual: 'bg-resalte ring-4 ring-resalte/35',
  proxima: 'border border-borde-campo bg-superficie',
}

const CHIP = 'inline-flex h-6 items-center rounded-sm px-2 font-bold text-13'

/**
 * Una semana de clases con su material. `foco` cambia cada vez que se elige en
 * la tira de semanas: la semana se desplaza a la vista y toma el foco.
 */
export function SemanaMaterial({
  seccionId,
  semana,
  visibles,
  estado,
  foco,
  edicion,
  formularioAbierto,
  alAbrirFormulario,
  alFallar,
}: {
  seccionId: number
  semana: Semana
  /** El material que pasa los filtros. */
  visibles: Semana['material']
  estado: keyof typeof PUNTOS
  foco?: object
  edicion?: Edicion
  formularioAbierto: boolean
  alAbrirFormulario: (abrir: boolean) => void
  alFallar: Fallar
}) {
  const item = useRef<HTMLLIElement>(null)
  const agregar = useRef<HTMLButtonElement>(null)
  const [hecho, setHecho] = useState('')
  const { numero, tema } = semana
  // La última semana de cada unidad, sin tema, es la de su práctica calificada.
  const evaluacion = !tema && numero % 4 === 0

  useEffect(() => {
    if (!foco) return
    item.current?.scrollIntoView?.({ block: 'start' })
    item.current?.focus({ preventScroll: true })
  }, [foco])

  const cerrarFormulario = () => {
    alAbrirFormulario(false)
    agregar.current?.focus()
  }

  return (
    <li
      ref={item}
      tabIndex={-1}
      aria-label={`Semana ${numero}`}
      className={`flex flex-wrap gap-3 border-atenuado border-t p-4 outline-none first:border-t-0 lg:gap-x-6 lg:gap-y-4 lg:p-6 ${estado === 'actual' ? 'bg-dorado-suave' : foco ? 'bg-accion-suave' : ''}`}
    >
      <div className="flex basis-full items-start gap-3 lg:flex-none lg:basis-34">
        <span
          aria-hidden="true"
          className={`mt-1.5 size-3 flex-none rounded-full ${PUNTOS[estado]}`}
        />
        <span className="flex flex-col items-start gap-1 tabular-nums">
          <span className="font-bold text-15 text-marino">Semana {numero}</span>
          <span className="text-14 text-texto-2">
            {rango(semana.desde, semana.hasta)}
          </span>
          {estado === 'actual' && (
            <span className={`${CHIP} bg-resalte text-marino`}>
              Semana actual
            </span>
          )}
          {estado === 'proxima' && (
            <span className={`${CHIP} bg-atenuado text-texto-2`}>Próxima</span>
          )}
        </span>
      </div>

      <div className="flex min-w-0 grow basis-full flex-col gap-4 lg:basis-65">
        <div className="flex min-h-8 flex-wrap items-center gap-x-3.5 gap-y-2">
          <span
            className={`font-semibold text-16 ${estado === 'proxima' ? 'text-texto-2' : 'text-texto'}`}
          >
            {tema ??
              (evaluacion ? `Práctica calificada ${numero / 4}` : 'Repaso')}
          </span>
          {evaluacion && (
            <span className={`${CHIP} bg-aviso-suave text-aviso`}>
              Evaluación
            </span>
          )}
          {edicion && (
            <button
              ref={agregar}
              type="button"
              aria-expanded={formularioAbierto}
              onClick={() => {
                setHecho('')
                alAbrirFormulario(!formularioAbierto)
              }}
              className={`ml-auto flex h-11 items-center gap-2 rounded-md border border-accion bg-superficie px-4 font-semibold text-15 text-marino-2 ${FOCO}`}
            >
              <Icono d="M12 5v14M5 12h14" size={14} />
              Agregar material
            </button>
          )}
        </div>

        {visibles.length > 0 ? (
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,14.5rem),1fr))] gap-4">
            {visibles.map((m) => (
              <TarjetaMaterial
                key={m.id}
                material={m}
                otrosTitulos={semana.material
                  .filter((o) => o.id !== m.id)
                  .map((o) => o.titulo)}
                edicion={edicion}
                alHecho={setHecho}
                alQuitar={() => {
                  setHecho('Material quitado.')
                  // La tarjeta desaparece: el foco queda en su semana.
                  item.current?.focus({ preventScroll: true })
                }}
                alFallar={alFallar}
              />
            ))}
          </ul>
        ) : (
          // En solo lectura, una semana que no llega no dice nada.
          !formularioAbierto &&
          (estado !== 'proxima' || edicion) && (
            <p className="text-15 text-texto-2">
              {estado === 'proxima'
                ? 'Aún sin material.'
                : 'Sin material publicado.'}
            </p>
          )
        )}

        {edicion && formularioAbierto && (
          <FormularioMaterial
            seccionId={seccionId}
            semana={numero}
            titulos={semana.material.map((m) => m.titulo)}
            edicion={edicion}
            alPublicar={() => {
              setHecho(`Material publicado en la semana ${numero}.`)
              cerrarFormulario()
            }}
            alCancelar={cerrarFormulario}
            alFallar={alFallar}
          />
        )}

        {/* Siempre montado: el lector de pantalla anuncia el texto que entra. */}
        {edicion && (
          <p
            role="status"
            className="rounded-md bg-exito-suave px-4 py-3 font-semibold text-15 text-exito empty:sr-only"
          >
            {hecho}
          </p>
        )}
      </div>
    </li>
  )
}
