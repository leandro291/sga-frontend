// Fechas en texto, sin date-fns: llegan como `AAAA-MM-DD` y se leen por partes,
// para que la zona horaria no mueva el día.

const MESES = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'setiembre',
  'octubre',
  'noviembre',
  'diciembre',
]

// Índice de `getUTCDay()`: 0 es domingo.
const DIAS = [
  'domingo',
  'lunes',
  'martes',
  'miércoles',
  'jueves',
  'viernes',
  'sábado',
]

function partes(iso: string) {
  const [anio, mes, dia] = iso.split('-').map(Number)
  // En UTC, así el día de la semana no depende de la zona del navegador.
  const semana = DIAS[new Date(Date.UTC(anio, mes - 1, dia)).getUTCDay()]
  return { anio, mes: MESES[mes - 1], dia, semana }
}

/** «15 al 26 de marzo de 2027»; nombra el mes o el año de inicio si cambian. */
export function textoPlazo(inicio: string, fin: string) {
  const i = partes(inicio)
  const f = partes(fin)
  const desde =
    i.anio !== f.anio
      ? `${i.dia} de ${i.mes} de ${i.anio}`
      : i.mes !== f.mes
        ? `${i.dia} de ${i.mes}`
        : `${i.dia}`
  return `${desde} al ${f.dia} de ${f.mes} de ${f.anio}`
}

/** «jueves 3 de diciembre». */
export function textoDia(iso: string) {
  const { semana, dia, mes } = partes(iso)
  return `${semana} ${dia} de ${mes}`
}

/** «Jue 3 dic». */
export function textoDiaCorto(iso: string) {
  const { semana, dia, mes } = partes(iso)
  return `${semana[0].toUpperCase()}${semana.slice(1, 3)} ${dia} ${mes.slice(0, 3)}`
}

/** «26 mar 2027», «02 dic 2026». */
export function fechaCorta(iso: string) {
  const { dia, mes, anio } = partes(iso)
  return `${String(dia).padStart(2, '0')} ${mes.slice(0, 3)} ${anio}`
}

/** El día y el mes abreviado: `{ dia: 18, mes: 'dic' }`. */
export function diaYMes(iso: string) {
  const { dia, mes } = partes(iso)
  return { dia, mes: mes.slice(0, 3) }
}
