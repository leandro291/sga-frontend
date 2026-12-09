import { expect, it } from 'vitest'
import { DERECHO_MATRICULA, soles } from './moneda'

it('escribe el monto con dos decimales', () => {
  expect(soles(DERECHO_MATRICULA)).toBe('S/ 120.00')
  expect(soles(0)).toBe('S/ 0.00')
})
