import { expect, it } from 'vitest'
import { textoDias } from './formato'

it('los días se leen en texto, de lunes a domingo', () => {
  expect(textoDias([2, 3])).toBe('Martes y miércoles')
  expect(textoDias([5])).toBe('Viernes')
  expect(textoDias([1, 3, 6])).toBe('Lunes, miércoles y sábado')
  expect(textoDias([])).toBe('')
})
