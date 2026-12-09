import { expect, it } from 'vitest'
import { textoCiclo } from './formato'

it('arma el ciclo como el lienzo', () => {
  expect(textoCiclo(6)).toBe('06 · Sexto')
  expect(textoCiclo(10)).toBe('10 · Décimo')
})
