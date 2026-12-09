import { DIAS } from '@/components/horario-semanal'
import type { components } from '@/lib/api/schema'
import { DERECHO_MATRICULA, soles } from '@/utils/moneda'

type Matricula = components['schemas']['Matricula']

/**
 * Una regla de la matrícula para el panel «Validación». `falta` dice qué hacer
 * cuando no se cumple (null si se cumple); `breve` es su nombre en la frase
 * «… : cumple» del celular; `deuda` marca la regla de las deudas, la única con
 * enlace y «Verificar pago». El front no calcula nada: lee la `validacion` del back.
 */
export type Linea = {
  titulo: string
  valor: string
  breve: string
  falta: string | null
  deuda?: true
}

const lista = (items: string[]) => items.join('; ')

/** Las 5 reglas, en el orden del panel. */
export function lineas(m: Matricula): Linea[] {
  const { creditos, cruces, sin_cupo, correquisitos } = m.validacion
  const sobran = creditos - m.max_creditos
  return [
    {
      titulo: 'Requisitos',
      valor: correquisitos.length
        ? lista(
            correquisitos.map((c) => `${c.curso} se lleva con ${c.requiere}`),
          )
        : 'Cumple',
      breve: 'requisitos',
      falta: correquisitos.length
        ? lista(correquisitos.map((c) => `llevar ${c.curso} con ${c.requiere}`))
        : null,
    },
    {
      titulo: 'Créditos',
      valor: `${creditos} de ${m.max_creditos}${
        sobran > 0
          ? ` · quita ${sobran}`
          : creditos === 0
            ? ' · elige cursos'
            : ''
      }`,
      breve: 'máximo de créditos',
      falta:
        sobran > 0
          ? `bajar a ${m.max_creditos} créditos`
          : creditos === 0
            ? 'elegir al menos un curso'
            : null,
    },
    {
      titulo: 'Cruce de horario',
      valor: cruces.length
        ? lista(
            cruces.map(
              (c) =>
                `${c.cursos.join(' y ')} · ${DIAS[c.dia - 1]} ${c.inicio.slice(0, 5)}`,
            ),
          )
        : 'Sin cruces',
      breve: 'horario sin cruces',
      falta: cruces.length ? 'resolver el cruce de horario' : null,
    },
    {
      titulo: 'Cupos',
      valor: sin_cupo.length ? `Sin cupo: ${sin_cupo.join(', ')}` : 'Con cupo',
      breve: 'cupos',
      falta: sin_cupo.length
        ? `cambiar ${sin_cupo.join(', ')} por una sección con cupo`
        : null,
    },
    {
      titulo: 'Deudas',
      valor: m.deuda_pendiente
        ? `${soles(DERECHO_MATRICULA)} pendiente`
        : 'Pagado',
      breve: 'deudas pagadas',
      falta: m.deuda_pendiente ? 'pagar el derecho de matrícula' : null,
      deuda: true,
    },
  ]
}

/** Lo que falta para matricularse; vacío si ya se puede. */
export const pendientes = (m: Matricula) =>
  lineas(m).flatMap((l) => (l.falta ? [l.falta] : []))

/** «a, b y c». */
export const unir = (textos: string[]) =>
  textos.join(', ').replace(/, ([^,]*)$/, ' y $1')
