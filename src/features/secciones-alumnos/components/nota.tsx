import { claseNota } from '../utils/formato'

/** Una nota con su color; «—» si no hay. El estado va también como texto para lectores de pantalla. */
export function Nota({
  valor,
  minimo,
  decimales = 0,
}: {
  valor: number | null
  minimo?: number
  decimales?: number
}) {
  const bajo = valor !== null && valor < (minimo ?? 11)
  return (
    <span className={claseNota(valor, minimo)}>
      {valor === null ? '—' : valor.toFixed(decimales)}
      {valor === null && <span className="sr-only">Sin nota</span>}
      {bajo && <span className="sr-only"> (desaprobada)</span>}
    </span>
  )
}
