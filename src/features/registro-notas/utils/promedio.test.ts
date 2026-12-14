import { describe, expect, it } from 'vitest'
import {
  ACTA_CERRADA,
  CERRADAS,
  GUARDADAS,
  NOTAS,
  PUBLICADA,
  registroDe,
  VENCIDA_SIN_PUBLICAR,
} from '../testing/notas'
import { cambiosDe, clave } from './notas'
import { promedioDe, promediosPrevios } from './promedio'

// Espejo de `tests/modules/evaluacion/test_service.py` del backend (reglas 10 y 11).
const cerrada = { vencida: true, publicada: true }
const promedio = (...unidades: Parameters<typeof registroDe>[0]) => {
  const { registro, notas } = registroDe(unidades)
  return promedioDe(registro, notas)
}

describe('promedioDe', () => {
  it('una unidad vencida sin publicar y sin nota cuenta 0', () => {
    // (14 + 12 + 15 + 0) / 4 = 10,25
    expect(
      promedio(
        { ...cerrada, evaluaciones: [[25, 14]] },
        { ...cerrada, evaluaciones: [[25, 12]] },
        { ...cerrada, evaluaciones: [[25, 15]] },
        { vencida: true, evaluaciones: [[25, null]] },
      ),
    ).toBe(10)
  })

  it('pondera con los pesos, sin redondeos intermedios', () => {
    // (15·14 + 35·8 + 15·14 + 35·14) / 100 = 11,9; la media simple daría 12,5.
    expect(
      promedio(
        { publicada: true, evaluaciones: [[15, 14]] },
        { publicada: true, evaluaciones: [[35, 8]] },
        { publicada: true, evaluaciones: [[15, 14]] },
        { publicada: true, evaluaciones: [[35, 14]] },
      ),
    ).toBe(12)
  })

  it('redondea la mitad hacia arriba', () => {
    expect(
      promedio(
        { publicada: true, evaluaciones: [[25, 10]] },
        { publicada: true, evaluaciones: [[25, 11]] },
      ),
    ).toBe(11)
    // 10,5 exacto: con decimales de coma flotante podría bajar a 10.
    expect(promedio({ publicada: true, evaluaciones: [[100, 10.5]] })).toBe(11)
    expect(promedio({ publicada: true, evaluaciones: [[100, 10.49]] })).toBe(10)
    expect(
      promedio({
        publicada: true,
        evaluaciones: [
          [35, 0.07],
          [65, 0.07],
        ],
      }),
    ).toBe(0)
  })

  it('divide entre el peso total: lo que falta vale 0', () => {
    // EP y EF de 20 %, cada uno en una unidad vigente o futura incompleta.
    const conNotas = (ep: number | null, ef: number | null) =>
      promedio(
        { evaluaciones: [[30, null]] },
        {
          evaluaciones: [
            [15, null],
            [20, ep],
          ],
        },
        {
          evaluaciones: [
            [15, null],
            [20, ef],
          ],
        },
      )
    expect(conNotas(null, null)).toBeNull()
    expect(conNotas(15, null)).toBe(3)
    expect(conNotas(15, 15)).toBe(6)
  })

  it('la unidad vigente sin nota vale 0', () => {
    expect(
      promedio(
        { ...cerrada, evaluaciones: [[25, 13]] },
        { ...cerrada, evaluaciones: [[25, 8]] },
        { ...cerrada, evaluaciones: [[25, 12]] },
        { evaluaciones: [[25, null]] },
      ),
    ).toBe(8) // 33 / 4 = 8,25
  })

  it('la unidad vigente con nota cuenta, aunque no esté publicada', () => {
    expect(
      promedio(
        { ...cerrada, evaluaciones: [[25, 12]] },
        { ...cerrada, evaluaciones: [[25, 14]] },
        { ...cerrada, evaluaciones: [[25, 13]] },
        { evaluaciones: [[25, 15]] },
      ),
    ).toBe(14) // 54 / 4 = 13,5
  })

  it('una nota que falta en una unidad publicada cuenta 0', () => {
    // (50·10 + 25·12 + 25·0) / 100
    expect(
      promedio(
        { ...cerrada, evaluaciones: [[50, 10]] },
        {
          publicada: true,
          evaluaciones: [
            [25, 12],
            [25, null],
          ],
        },
      ),
    ).toBe(8)
  })

  it('una unidad vencida sin publicar vale 0 aunque tenga notas', () => {
    expect(
      promedio(
        { ...cerrada, evaluaciones: [[50, 10]] },
        { vencida: true, evaluaciones: [[50, 16]] },
      ),
    ).toBe(5)
  })

  it('una unidad vigente incompleta cuenta las notas que tiene', () => {
    expect(
      promedio(
        { ...cerrada, evaluaciones: [[50, 10]] },
        {
          evaluaciones: [
            [25, 20],
            [25, null],
          ],
        },
      ),
    ).toBe(10) // (50·10 + 25·20 + 25·0) / 100
  })

  it('sin nada que contar es null', () => {
    expect(promedio()).toBeNull()
    expect(promedio({ evaluaciones: [] })).toBeNull()
    expect(promedio({ evaluaciones: [[100, null]] })).toBeNull()
  })
})

describe('promediosPrevios', () => {
  const k = (detalle: number) => clave(detalle, 'P1U4')

  it('calcula solo a quien tiene celdas cambiadas y válidas', () => {
    const cambios = cambiosDe(NOTAS, { [k(11)]: '12', [k(10)]: 'x' })
    expect(promediosPrevios(NOTAS, cambios)).toEqual(new Map([[11, 10]]))
  })

  it('sin cambios no hay vista previa', () => {
    expect(promediosPrevios(NOTAS, cambiosDe(NOTAS, {})).size).toBe(0)
  })

  it('borrar la nota de la unidad vigente la deja en 0', () => {
    const cambios = cambiosDe(NOTAS, { [k(10)]: '' })
    // (12 + 14 + 13 + 0) / 4 = 9,75
    expect(promediosPrevios(NOTAS, cambios)).toEqual(new Map([[10, 10]]))
  })
})

it.each([
  ['NOTAS', NOTAS],
  ['GUARDADAS', GUARDADAS],
  ['PUBLICADA', PUBLICADA],
  ['CERRADAS', CERRADAS],
  ['ACTA_CERRADA', ACTA_CERRADA],
  ['VENCIDA_SIN_PUBLICAR', VENCIDA_SIN_PUBLICAR],
])('el prom_final de cada alumno de %s cumple la regla', (_, registro) => {
  for (const a of registro.alumnos)
    expect(a.prom_final).toBe(promedioDe(registro, a.notas))
})
