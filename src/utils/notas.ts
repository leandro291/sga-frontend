/** Nota mínima para aprobar una unidad. */
export const NOTA_MINIMA = 11

/** Color de una nota: `peligro` bajo `minimo` (11 en una unidad; 10,5 en el promedio parcial); sin nota, en gris. */
export function claseNota(nota: number | null, minimo = NOTA_MINIMA) {
  if (nota === null) return 'text-texto-2'
  return nota < minimo ? 'text-peligro' : 'text-nota-aprobada'
}
