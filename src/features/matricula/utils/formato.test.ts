import { expect, it } from 'vitest'
import { textoCiclo, textoPlazo } from './formato'

it('arma el plazo y el ciclo como el lienzo', () => {
  expect(textoPlazo('2027-03-15', '2027-03-26')).toBe(
    '15 al 26 de marzo de 2027',
  )
  expect(textoPlazo('2027-02-28', '2027-03-05')).toBe(
    '28 de febrero al 5 de marzo de 2027',
  )
  expect(textoCiclo(6)).toBe('06 · Sexto')
  expect(textoCiclo(10)).toBe('10 · Décimo')
})
