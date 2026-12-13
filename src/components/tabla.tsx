import {
  type ColumnDef,
  type RowData,
  tableFeatures,
  useTable,
} from '@tanstack/react-table'
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

// Tabla base sin funciones extra (orden, filtros y selección, cuando una pantalla los pida).
const caracteristicas = tableFeatures({})

export type ColumnaTabla<T extends RowData> = ColumnDef<
  typeof caracteristicas,
  T
>

const celda = 'px-3.5 first:pl-5.5 last:pr-5.5'

/**
 * `titulo` nombra la región desplazable; `vacio` se muestra si no hay datos; `destacada` marca la fila elegida;
 * `clicable` es para filas con un botón estirado (`botonDeFila`): la fila hace de ancla de su capa y avisa con el hover.
 */
export function Tabla<T extends RowData>({
  columnas,
  datos,
  titulo,
  vacio,
  destacada,
  clicable,
}: {
  columnas: ColumnaTabla<T>[]
  datos: T[]
  titulo: string
  vacio: ReactNode
  destacada?: (dato: T) => boolean
  clicable?: boolean
}) {
  const table = useTable({
    features: caracteristicas,
    columns: columnas,
    data: datos,
  })

  if (datos.length === 0) return vacio

  return (
    <section
      aria-label={titulo}
      // biome-ignore lint/a11y/noNoninteractiveTabindex: la región se desplaza con el teclado (guía responsive-table).
      tabIndex={0}
      className="relative overflow-x-auto focus-visible:outline-2 focus-visible:outline-accion focus-visible:outline-offset-2"
    >
      <table className="w-full border-collapse whitespace-nowrap text-15">
        <thead>
          {table.getHeaderGroups().map((grupo) => (
            <tr
              key={grupo.id}
              className="border-borde border-b text-left text-texto-2"
            >
              {grupo.headers.map((cabecera) => (
                <th
                  key={cabecera.id}
                  scope="col"
                  className={`${celda} py-3 font-semibold`}
                >
                  {cabecera.isPlaceholder ? null : (
                    <table.FlexRender header={cabecera} />
                  )}
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.map((fila) => {
            const elegida = destacada?.(fila.original)
            return (
              <tr
                key={fila.id}
                aria-current={elegida || undefined}
                className={cn(
                  'h-13 border-atenuado border-t',
                  clicable && 'relative',
                  elegida
                    ? 'bg-dorado-suave'
                    : clicable && 'hover:bg-accion-suave',
                )}
              >
                {fila.getAllCells().map((c) => (
                  <td key={c.id} className={celda}>
                    <table.FlexRender cell={c} />
                  </td>
                ))}
              </tr>
            )
          })}
        </tbody>
      </table>
    </section>
  )
}
