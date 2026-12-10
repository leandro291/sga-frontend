import { expect, it } from 'vitest'
import { claseNota, textoDias } from './formato'

it('los días se leen en texto, de lunes a domingo', () => {
  expect(textoDias([2, 3])).toBe('Martes y miércoles')
  expect(textoDias([5])).toBe('Viernes')
  expect(textoDias([1, 3, 6])).toBe('Lunes, miércoles y sábado')
  expect(textoDias([])).toBe('')
})

it('la nota bajo el mínimo es peligro; sin nota va en gris', () => {
  expect(claseNota(10)).toBe('text-peligro')
  expect(claseNota(11)).toBe('text-nota-aprobada')
  expect(claseNota(10.5, 10.5)).toBe('text-nota-aprobada')
  expect(claseNota(10, 10.5)).toBe('text-peligro')
  expect(claseNota(null)).toBe('text-texto-2')
})
