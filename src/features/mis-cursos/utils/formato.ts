// Textos de «Mis Cursos». Las fechas llegan como `AAAA-MM-DD` y se leen por
// partes, para que la zona horaria no mueva el día.

const MESES = 'ene feb mar abr may jun jul ago set oct nov dic'.split(' ')

/** «31-08-2026». */
export const fechaNumerica = (iso: string) => iso.split('-').reverse().join('-')

/** «31 ago – 19 dic 2026»; nombra el año de inicio solo si cambia. */
export function rangoCorto(inicio: string, fin: string) {
  const [i, f] = [inicio, fin].map((iso) => {
    const [anio, mes, dia] = iso.split('-').map(Number)
    return { anio, texto: `${dia} ${MESES[mes - 1]}` }
  })
  const anioInicio = i.anio === f.anio ? '' : ` ${i.anio}`
  return `${i.texto}${anioInicio} – ${f.texto} ${f.anio}`
}
