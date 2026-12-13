import { describe, expect, it } from 'vitest'
import { CASTILLO, NOTAS } from '../testing/notas'
import {
  aNota,
  cambiosDe,
  clave,
  esNota,
  fechaCorta,
  pendientesDe,
  textoNota,
} from './notas'

describe('esNota y aNota', () => {
  it.each(['0', '20', '14', '14,5', '14.25', '0,05', ' 9 ', '20,00'])(
    '«%s» es una nota',
    (t) => expect(esNota(t)).toBe(true),
  )
  it.each(['', '-1', '21', '20,01', '14,255', 'x', '1e1', '14,', ',5', '100'])(
    '«%s» no lo es',
    (t) => expect(esNota(t)).toBe(false),
  )
  it('lee coma y punto y deja vacío en null', () => {
    expect([aNota('14,25'), aNota('14.25'), aNota('  '), aNota('0')]).toEqual([
      14.25,
      14.25,
      null,
      0,
    ])
  })
})

it('textoNota escribe con coma y sin ceros de más', () => {
  expect([
    textoNota(14.25),
    textoNota(14),
    textoNota(0),
    textoNota(null),
  ]).toEqual(['14,25', '14', '0', ''])
})

it('fechaCorta pasa AAAA-MM-DD a DD-MM-AAAA', () => {
  expect(fechaCorta('2026-12-18')).toBe('18-12-2026')
})

describe('cambiosDe', () => {
  const k = (detalle: number) => clave(detalle, 'P1U4')

  it('sin borrador no hay cambios', () => {
    const { celdas, invalidos } = cambiosDe(NOTAS, {})
    expect([celdas, invalidos.size]).toEqual([[], 0])
  })

  it('envía solo lo que difiere de lo guardado, con el número y null al vaciar', () => {
    const { celdas } = cambiosDe(NOTAS, {
      [k(10)]: '15', // igual a lo guardado
      [k(11)]: '12,5',
    })
    expect(celdas).toEqual([{ detalle_id: 11, codigo: 'P1U4', nota: 12.5 }])
    expect(cambiosDe(NOTAS, { [k(10)]: '' }).celdas).toEqual([
      { detalle_id: 10, codigo: 'P1U4', nota: null },
    ])
  })

  it('una celda que no es nota marca al alumno y no se envía', () => {
    const { celdas, invalidos } = cambiosDe(NOTAS, { [k(11)]: '21' })
    expect([celdas, [...invalidos]]).toEqual([[], [11]])
  })

  it('ignora las evaluaciones que ya no son editables', () => {
    const { celdas } = cambiosDe(NOTAS, { [clave(10, 'P1U1')]: '20' })
    expect(celdas).toEqual([])
  })
})

it('pendientesDe cuenta lo vacío contando lo escrito', () => {
  const sin = pendientesDe(NOTAS, {})
  expect([[...sin.alumnos], sin.porCodigo.get('P1U4')]).toEqual([
    [CASTILLO.detalle_id],
    1,
  ])
  const lleno = pendientesDe(NOTAS, { [clave(11, 'P1U4')]: '12' })
  expect(lleno.alumnos.size).toBe(0)
  const vaciado = pendientesDe(NOTAS, { [clave(10, 'P1U4')]: '' })
  expect(vaciado.alumnos.size).toBe(2)
})
