import { expect, it } from 'vitest'
import { esExtremo, moverVentana, semanasDe, ventanaInicial } from './semanas'

it('abre con la semana actual de última; sin ella o al inicio, en la 1; al final, no pasa de 16', () => {
  expect(ventanaInicial(14, 8)).toBe(7)
  expect(ventanaInicial(14, 6)).toBe(9)
  expect(ventanaInicial(3, 8)).toBe(1)
  expect(ventanaInicial(null, 6)).toBe(1)
  expect(ventanaInicial(16, 6)).toBe(11)
})

it('mover la ventana no sale de 1 a 16 y marca los extremos', () => {
  expect(moverVentana(7, 8, -1)).toBe(1)
  expect(moverVentana(7, 8, 1)).toBe(9)
  expect(moverVentana(9, 6, 1)).toBe(11)
  expect(esExtremo(1, 8, -1)).toBe(true)
  expect(esExtremo(1, 8, 1)).toBe(false)
  expect(esExtremo(9, 8, 1)).toBe(true)
  expect(semanasDe(9, 6)).toEqual([9, 10, 11, 12, 13, 14])
})
