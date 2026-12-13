import { useState } from 'react'
import { type ColumnaTabla, Tabla } from '@/components/tabla'
import type { components } from '@/lib/api/schema'
import { foco } from '@/utils/estilos'
import { fechaCorta } from '@/utils/fecha'
import { soles } from '@/utils/moneda'
import { OrdenPago } from './orden-pago'

type Pendiente = components['schemas']['DeudaPendiente']

const VACIO = 'No tienes deudas pendientes.'

const BOTON = `rounded-lg bg-accion font-semibold text-15 text-superficie hover:bg-marino-2 ${foco}`

const columnasDe = (alVer: (id: number) => void): ColumnaTabla<Pendiente>[] => [
  {
    id: 'concepto',
    header: 'Concepto',
    cell: ({ row }) => (
      <span className="font-semibold">{row.original.concepto}</span>
    ),
  },
  {
    id: 'periodo',
    header: 'Periodo',
    cell: ({ row }) => (
      <span className="tabular-nums">{row.original.periodo ?? '—'}</span>
    ),
  },
  {
    id: 'emision',
    header: 'Emisión',
    cell: ({ row }) => (
      <span className="tabular-nums">
        {fechaCorta(row.original.emitida_el)}
      </span>
    ),
  },
  {
    id: 'vence',
    header: 'Vence',
    cell: ({ row }) => (
      <span className="tabular-nums">{fechaCorta(row.original.vence_el)}</span>
    ),
  },
  {
    id: 'monto',
    header: () => <span className="block text-right">Monto</span>,
    cell: ({ row }) => (
      <span className="block text-right font-bold text-peligro tabular-nums">
        {soles(row.original.monto_centimos / 100)}
      </span>
    ),
  },
  {
    id: 'pago',
    header: () => <span className="sr-only">Pago</span>,
    cell: ({ row }) => (
      <span className="block text-right">
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={() => alVer(row.original.id)}
          className={`h-10 px-4.5 ${BOTON}`}
        >
          Ver código de pago
        </button>
      </span>
    ),
  },
]

/** Escritorio: tabla; celular: una tarjeta por deuda. Sin deuda, el mismo texto en ambos. */
export function TablaPendientes({ pendientes }: { pendientes: Pendiente[] }) {
  const [abierta, setAbierta] = useState<number>()
  // Una sola vez: con columnas nuevas la tabla remonta las celdas y, al cerrar la
  // orden, el foco no tendría a qué botón volver.
  const [columnas] = useState(() => columnasDe(setAbierta))
  const orden = pendientes.find((d) => d.id === abierta)
  if (pendientes.length === 0)
    return (
      <p className="p-4 text-14 text-texto-2 max-lg:rounded-lg max-lg:border max-lg:border-borde max-lg:bg-superficie lg:px-5.5 lg:py-8 lg:text-15">
        {VACIO}
      </p>
    )
  return (
    <>
      <div className="max-lg:hidden">
        <Tabla
          columnas={columnas}
          datos={pendientes}
          titulo="Tabla de deudas pendientes"
          vacio={null}
        />
      </div>
      <ul className="flex flex-col gap-3 lg:hidden">
        {pendientes.map((d) => (
          <li
            key={d.id}
            className="flex flex-col gap-3 rounded-lg border border-borde bg-superficie p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <span className="flex min-w-0 flex-col gap-1">
                <span className="font-semibold text-15">{d.concepto}</span>
                <span className="text-14 text-texto-2 tabular-nums">
                  {d.periodo ?? '—'} · emitida {fechaCorta(d.emitida_el)}
                </span>
                <span className="text-14 text-texto-2 tabular-nums">
                  Vence {fechaCorta(d.vence_el)}
                </span>
              </span>
              <span className="font-bold text-16 text-peligro tabular-nums">
                {soles(d.monto_centimos / 100)}
              </span>
            </div>
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={() => setAbierta(d.id)}
              className={`h-12 ${BOTON}`}
            >
              Ver código de pago
            </button>
          </li>
        ))}
      </ul>
      {orden && (
        <OrdenPago deuda={orden} alCerrar={() => setAbierta(undefined)} />
      )}
    </>
  )
}
