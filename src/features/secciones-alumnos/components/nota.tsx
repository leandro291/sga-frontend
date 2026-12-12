import { claseNota, NOTA_MINIMA } from '@/utils/notas'

/** Una nota con su color, tal como llega (sin redondear) o con `decimales` fijos; «—» si no hay. El estado va también como texto para lectores de pantalla. */
export function Nota({
  valor,
  minimo,
  decimales,
}: {
  valor: number | null
  minimo?: number
  decimales?: number
}) {
  const bajo = valor !== null && valor < (minimo ?? NOTA_MINIMA)
  return (
    <span className={claseNota(valor, minimo)}>
      {valor === null
        ? '—'
        : decimales === undefined
          ? String(valor)
          : valor.toFixed(decimales)}
      {valor === null && <span className="sr-only">Sin registrar</span>}
      {bajo && <span className="sr-only"> (desaprobada)</span>}
    </span>
  )
}
