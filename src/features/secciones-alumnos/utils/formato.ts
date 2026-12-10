// Textos de «Secciones y alumnos». El front no calcula notas ni porcentajes: solo les da formato.

const DIAS = [
  'lunes',
  'martes',
  'miércoles',
  'jueves',
  'viernes',
  'sábado',
  'domingo',
]

/** «Martes y miércoles»; `dias` va de 1 (lunes) a 7, ordenado y sin repetir. */
export function textoDias(dias: number[]) {
  const nombres = dias.map((d) => DIAS[d - 1])
  const texto =
    nombres.length > 1
      ? `${nombres.slice(0, -1).join(', ')} y ${nombres.at(-1)}`
      : (nombres[0] ?? '')
  return texto.charAt(0).toUpperCase() + texto.slice(1)
}

/** Color de una nota: `peligro` bajo `minimo` (11 en una unidad; 10,5 en el promedio parcial); sin nota, en gris. */
export function claseNota(nota: number | null, minimo = 11) {
  if (nota === null) return 'text-texto-2'
  return nota < minimo ? 'text-peligro' : 'text-nota-aprobada'
}
