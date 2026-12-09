import type { components } from '@/lib/api/schema'

// Textos de la matrícula, sin date-fns: las fechas llegan como `AAAA-MM-DD` y se
// leen por partes, sin `Date`, para que la zona horaria no mueva el día.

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

const ORDINALES = [
  'Primero',
  'Segundo',
  'Tercero',
  'Cuarto',
  'Quinto',
  'Sexto',
  'Séptimo',
  'Octavo',
  'Noveno',
  'Décimo',
]

function partes(iso: string) {
  const [anio, mes, dia] = iso.split('-').map(Number)
  return { anio, mes: MESES[mes - 1], dia }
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

/** «06 · Sexto». */
export function textoCiclo(ciclo: number) {
  return `${String(ciclo).padStart(2, '0')} · ${ORDINALES[ciclo - 1]}`
}

const DIAS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']

type Bloque = components['schemas']['Bloque']

/** «(T) Lun 08:00–09:40 · (L) Mié 13:50–17:10»; `dia` va de 1 (lunes) a 7. */
export function textoHorario(bloques: Bloque[]) {
  return bloques
    .map(
      (b) =>
        `(${b.tipo}) ${DIAS[b.dia - 1]} ${b.inicio.slice(0, 5)}–${b.fin.slice(0, 5)}`,
    )
    .join(' · ')
}
