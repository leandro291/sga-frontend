import { expect, it } from 'vitest'
import { claseNota } from './notas'

it('la nota bajo el mínimo es peligro; sin nota va en gris', () => {
  expect(claseNota(10)).toBe('text-peligro')
  expect(claseNota(11)).toBe('text-nota-aprobada')
  expect(claseNota(10.5, 10.5)).toBe('text-nota-aprobada')
  expect(claseNota(10, 10.5)).toBe('text-peligro')
  expect(claseNota(null)).toBe('text-texto-2')
})
