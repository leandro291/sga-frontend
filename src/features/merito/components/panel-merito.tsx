import type { ReactNode } from 'react'
import type { components } from '@/lib/api/schema'
import { ciclo, enPodio, ordinal, promedio, textoVacio } from '../utils/formato'

type Periodo = components['schemas']['PeriodoMerito']
type Merito = components['schemas']['Merito']

function Dato({ titulo, valor }: { titulo: string; valor: string }) {
  return (
    <div className="rounded-lg border border-borde bg-superficie px-5 py-4">
      <dt className="text-13 text-texto-2">{titulo}</dt>
      <dd className="font-bold text-22 text-marino tabular-nums">{valor}</dd>
    </div>
  )
}

/** El podio: la tarjeta de resumen con el puesto, el total del ciclo, el promedio y el ciclo. */
function Resumen({ merito: m }: { merito: Merito }) {
  return (
    <div className="flex flex-col gap-4">
      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Dato titulo="Puesto" valor={ordinal(m.puesto)} />
        <Dato titulo="Estudiantes del ciclo" valor={String(m.total)} />
        <Dato titulo="Promedio ponderado" valor={promedio(m.promedio)} />
        <Dato titulo="Ciclo" valor={ciclo(m.ciclo)} />
      </dl>
      {m.empate && (
        <p className="text-15 text-texto-2">
          Empate: otro estudiante comparte tu promedio y tu puesto.
        </p>
      )}
    </div>
  )
}

/** Sin podio, en curso o sin periodos: el estado vacío con su texto. */
function SinInformacion({ periodo }: { periodo?: Periodo }) {
  return (
    <div
      role="status"
      className="flex min-h-105 flex-col items-center justify-center gap-3 rounded-lg border border-borde-campo border-dashed bg-superficie px-6 py-8 text-center"
    >
      <span className="flex size-16 items-center justify-center rounded-full bg-accion-suave text-marino-2">
        <svg
          width="28"
          height="28"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M14 3H6v18h6M14 3l4 4v4M14 3v4h4M17 20a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.5 19.5L22 22" />
        </svg>
      </span>
      <p className="font-bold text-18 text-marino lg:text-22">
        No se encontró información
      </p>
      <p className="max-w-90 text-15 text-texto-2 leading-normal">
        {textoVacio(periodo)}
      </p>
    </div>
  )
}

/**
 * El panel del periodo elegido. `acciones` (los botones de la 9.3) solo llega en el podio:
 * va en la cabecera del panel en escritorio y bajo el panel en el celular.
 */
export function PanelMerito({
  periodo,
  acciones,
}: {
  periodo?: Periodo
  acciones?: ReactNode
}) {
  const podio = !!periodo?.merito && enPodio(periodo.merito)
  const titulo = podio
    ? `Reconocimiento · ${periodo.periodo}`
    : periodo
      ? `Orden de mérito · ${periodo.periodo}`
      : 'Orden de mérito'
  return (
    <>
      <section
        aria-labelledby="om-doc"
        className="overflow-hidden bg-superficie max-lg:border-borde max-lg:border-y lg:rounded-lg lg:border lg:border-borde"
      >
        <div className="flex min-h-14 flex-wrap items-center justify-between gap-x-4 gap-y-2.5 border-borde border-b px-4 py-2 lg:px-5.5">
          <h2 id="om-doc" className="font-semibold text-16 text-marino">
            {titulo}
          </h2>
          {acciones && <div className="max-lg:hidden">{acciones}</div>}
        </div>
        <div className="bg-atenuado p-4 lg:p-8">
          {podio && periodo.merito ? (
            <Resumen merito={periodo.merito} />
          ) : (
            <SinInformacion periodo={periodo} />
          )}
        </div>
      </section>
      {acciones && (
        <div className="flex flex-col gap-2 border-borde border-t bg-superficie p-4 lg:hidden">
          {acciones}
        </div>
      )}
    </>
  )
}
