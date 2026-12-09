import { type ColumnaTabla, Tabla } from '@/components/tabla'
import { fechaCorta } from '@/utils/fecha'
import type { Pendiente } from '../utils/ejemplo'
import { soles } from '../utils/resumen'

const VACIO = 'No tienes deudas pendientes.'

const columnas: ColumnaTabla<Pendiente>[] = [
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
      <span className="tabular-nums">{row.original.periodo}</span>
    ),
  },
  {
    id: 'emision',
    header: 'Emisión',
    cell: ({ row }) => (
      <span className="tabular-nums">{fechaCorta(row.original.emision)}</span>
    ),
  },
  {
    id: 'vence',
    header: 'Vence',
    cell: ({ row }) => (
      <span className="tabular-nums">{fechaCorta(row.original.vence)}</span>
    ),
  },
  {
    id: 'monto',
    header: () => <span className="block text-right">Monto</span>,
    cell: ({ row }) => (
      <span className="block text-right font-bold text-peligro tabular-nums">
        {soles(row.original.monto)}
      </span>
    ),
  },
]

/** Escritorio: tabla; celular: una tarjeta por deuda. Sin deuda, el mismo texto en ambos. */
export function TablaPendientes({ pendientes }: { pendientes: Pendiente[] }) {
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
            key={`${d.concepto}-${d.periodo}`}
            className="flex min-h-14 items-start justify-between gap-3 rounded-lg border border-borde bg-superficie p-4"
          >
            <span className="flex min-w-0 flex-col gap-1">
              <span className="font-semibold text-15">{d.concepto}</span>
              <span className="text-14 text-texto-2 tabular-nums">
                {d.periodo} · emitida {fechaCorta(d.emision)}
              </span>
              <span className="text-14 text-texto-2 tabular-nums">
                Vence {fechaCorta(d.vence)}
              </span>
            </span>
            <span className="font-bold text-16 text-peligro tabular-nums">
              {soles(d.monto)}
            </span>
          </li>
        ))}
      </ul>
    </>
  )
}
