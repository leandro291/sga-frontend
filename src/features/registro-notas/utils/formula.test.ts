import { expect, it } from 'vitest'
import { sumaDe, textoFormula } from './formula'

const filas = (...pesos: [string, string][]) =>
  pesos.map(([codigo, peso]) => ({ codigo, peso }))

it('vista previa: con pesos iguales es la media', () => {
  expect(
    textoFormula(
      filas(['P1U1', '25'], ['P1U2', '25'], ['P1U3', '25'], ['P1U4', '25']),
    ),
  ).toBe('(P1U1 + P1U2 + P1U3 + P1U4) / 4')
})

it('vista previa: con pesos desiguales multiplica cada una', () => {
  expect(textoFormula(filas(['P1U4', '15'], ['EF', '5']))).toBe(
    '0.15 × P1U4 + 0.05 × EF',
  )
})

it.each(['', '0', '101', '2.5', 'diez'])(
  'con el peso «%s» no hay suma',
  (peso) => {
    expect(sumaDe(filas(['P1U1', '25'], ['EF', peso]))).toBeNull()
  },
)
