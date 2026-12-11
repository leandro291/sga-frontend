/** Una fila del borrador: el peso es lo que hay escrito en el campo. */
export type Fila = { codigo: string; peso: string }

export const esPeso = (texto: string) =>
  /^\d{1,3}$/.test(texto.trim()) && +texto >= 1 && +texto <= 100

/** La suma de los pesos, o `null` si alguno no vale. */
export const sumaDe = (filas: Fila[]) =>
  filas.every((f) => esPeso(f.peso))
    ? filas.reduce((suma, f) => suma + +f.peso, 0)
    : null

/** La vista previa del promedio final, como en el lienzo. Con pesos válidos. */
export function textoFormula(filas: Fila[]) {
  if (filas.every((f) => +f.peso === +filas[0].peso))
    return `(${filas.map((f) => f.codigo).join(' + ')}) / ${filas.length}`
  return filas
    .map((f) => `${(+f.peso / 100).toFixed(2)} × ${f.codigo}`)
    .join(' + ')
}
