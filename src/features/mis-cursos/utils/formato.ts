import { DIAS } from '@/components/horario-semanal'
import type { components } from '@/lib/api/schema'

// Textos de «Mis Cursos». Las fechas llegan como `AAAA-MM-DD` y se leen por
// partes, para que la zona horaria no mueva el día.

type Bloque = components['schemas']['BloqueCursado']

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

/** «(T) Lun 13:50 a 15:30»; `dia` va de 1 (lunes) a 7. */
export const textoHora = (b: Bloque) =>
  `(${b.tipo}) ${DIAS[b.dia - 1]} ${b.inicio.slice(0, 5)} a ${b.fin.slice(0, 5)}`

/** «Aula 301» o, si el bloque es de un grupo, «Lab. de Cómputo 2 · 90G». */
export const textoAula = (b: Bloque) =>
  b.grupo ? `${b.aula} · ${b.grupo}` : b.aula
