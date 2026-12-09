import { expect, it } from 'vitest'
import { textoDia, textoDiaCorto, textoPlazo } from './fecha'

it('arma el plazo como el lienzo', () => {
  expect(textoPlazo('2027-03-15', '2027-03-26')).toBe(
    '15 al 26 de marzo de 2027',
  )
  expect(textoPlazo('2027-02-28', '2027-03-05')).toBe(
    '28 de febrero al 5 de marzo de 2027',
  )
})

it('arma el día con su día de la semana', () => {
  expect(textoDia('2026-12-03')).toBe('jueves 3 de diciembre')
  expect(textoDiaCorto('2026-12-03')).toBe('Jue 3 dic')
  expect(textoDia('2026-12-06')).toBe('domingo 6 de diciembre')
  expect(textoDiaCorto('2026-09-30')).toBe('Mié 30 set')
})
