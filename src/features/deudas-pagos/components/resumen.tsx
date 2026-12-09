import type { resumen } from '../utils/resumen'

const ETIQUETA = 'text-14 text-texto-2 lg:text-13'

/**
 * Las tres cifras de la ventana. Escritorio: tres celdas en una fila; celular:
 * «Total pendiente» y «Próximo vencimiento» arriba y «Pagado en 2026» en una
 * línea debajo. El color nunca va solo: cada cifra lleva su rótulo.
 */
export function Resumen({
  total,
  hayDeuda,
  proximoVencimiento,
  pagado2026,
}: Pick<
  ReturnType<typeof resumen>,
  'total' | 'hayDeuda' | 'proximoVencimiento' | 'pagado2026'
>) {
  return (
    <section
      aria-label="Resumen"
      className="overflow-hidden rounded-lg border border-borde bg-superficie p-4 lg:p-0"
    >
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-3 lg:gap-0">
        <div className="flex flex-col gap-1 lg:gap-0.5 lg:px-7 lg:py-4.5">
          <dt className={ETIQUETA}>Total pendiente</dt>
          <dd
            // Sin `cn`: tailwind-merge toma `text-26` por un color y lo borra al ver `text-peligro`.
            className={`font-bold text-26 leading-tight tabular-nums ${hayDeuda ? 'text-peligro' : 'text-exito'}`}
          >
            {total}
          </dd>
        </div>
        <div className="flex flex-col items-end gap-1 text-right lg:items-start lg:gap-0.5 lg:border-atenuado lg:border-l lg:px-7 lg:py-4.5 lg:text-left">
          <dt className={ETIQUETA}>Próximo vencimiento</dt>
          <dd className="font-bold text-14 tabular-nums lg:text-26 lg:leading-tight">
            {proximoVencimiento}
          </dd>
        </div>
        <div className="col-span-2 flex items-baseline justify-between gap-3 border-atenuado border-t pt-3 lg:col-span-1 lg:flex-col lg:items-start lg:justify-start lg:gap-0.5 lg:border-t-0 lg:border-l lg:px-7 lg:py-4.5">
          <dt className="text-15 text-texto-2 lg:text-13">Pagado en 2026</dt>
          <dd className="font-bold text-15 tabular-nums lg:text-26 lg:leading-tight">
            {pagado2026}
          </dd>
        </div>
      </dl>
    </section>
  )
}
