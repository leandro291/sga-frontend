import { type ColumnaTabla, Tabla } from '@/components/tabla'
import type { components } from '@/lib/api/schema'
import { fechaCorta } from '@/utils/fecha'
import { soles } from '@/utils/moneda'

type Pago = components['schemas']['PagoHecho']

const columnas: ColumnaTabla<Pago>[] = [
  {
    id: 'fecha',
    header: 'Fecha',
    cell: ({ row }) => (
      <span className="tabular-nums">{fechaCorta(row.original.fecha)}</span>
    ),
  },
  {
    id: 'concepto',
    header: 'Concepto',
    cell: ({ row }) => row.original.concepto,
  },
  {
    id: 'periodo',
    header: 'Periodo',
    cell: ({ row }) => (
      <span className="tabular-nums">{row.original.periodo ?? '—'}</span>
    ),
  },
  {
    id: 'recibo',
    header: 'Recibo',
    cell: ({ row }) => (
      <span className="text-texto-2 tabular-nums">{row.original.recibo}</span>
    ),
  },
  {
    id: 'monto',
    header: () => <span className="block text-right">Monto</span>,
    cell: ({ row }) => (
      <span className="block text-right font-semibold tabular-nums">
        {soles(row.original.monto_centimos / 100)}
      </span>
    ),
  },
]

/** Escritorio: tabla; celular: lista de filas de 56 px como mínimo. */
export function TablaPagos({ pagos }: { pagos: Pago[] }) {
  return (
    <>
      <div className="max-lg:hidden">
        <Tabla
          columnas={columnas}
          datos={pagos}
          titulo="Tabla de pagos realizados"
          vacio={null}
        />
      </div>
      <ul className="overflow-hidden rounded-lg border border-borde bg-superficie lg:hidden">
        {pagos.map((p) => (
          <li
            key={p.recibo}
            className="flex min-h-14 items-center justify-between gap-3 border-atenuado border-t px-4 py-2 first:border-t-0"
          >
            <span className="flex min-w-0 flex-col gap-1">
              <span className="font-medium text-15">
                {p.concepto} · {p.periodo ?? '—'}
              </span>
              <span className="text-14 text-texto-2 tabular-nums">
                {fechaCorta(p.fecha)} · {p.recibo}
              </span>
            </span>
            <span className="font-semibold text-15 tabular-nums">
              {soles(p.monto_centimos / 100)}
            </span>
          </li>
        ))}
      </ul>
    </>
  )
}
