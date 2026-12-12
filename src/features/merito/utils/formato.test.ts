import { expect, it } from 'vitest'
import {
  ANTIGUO,
  EN_CURSO,
  FUERA,
  PERIODOS,
  PODIO,
  PODIO_2025,
} from '../testing/merito'
import {
  aniosDe,
  ciclo,
  detalle,
  detalleCorto,
  enPodio,
  promedio,
  textoVacio,
} from './formato'

it('el detalle dice promedio en el podio, puesto de total fuera de él y en curso', () => {
  expect(detalle(PODIO)).toBe('Promedio 14.40')
  expect(detalle(PODIO_2025)).toBe('Promedio 14.23 · empate')
  expect(detalle(FUERA)).toBe('Puesto 19 de 44')
  expect(detalle(EN_CURSO)).toBe('En curso')
  expect(detalleCorto(PODIO)).toBe('2.º puesto')
  expect(detalleCorto(PODIO_2025)).toBe('3.º puesto (empate)')
  expect(detalleCorto(ANTIGUO)).toBe('Puesto 15')
  expect(detalleCorto(EN_CURSO)).toBe('En curso')
})

it('el podio es del 1.º al 3.º y nunca en curso', () => {
  expect(enPodio(PODIO.merito)).toBe(true)
  expect(enPodio(FUERA.merito)).toBe(false)
  expect(enPodio(null)).toBe(false)
})

it('da formato al ciclo, al promedio y al estado vacío', () => {
  expect(ciclo(4)).toBe('04')
  expect(promedio(14.4)).toBe('14.40')
  expect(textoVacio(undefined)).toBe('Aún no tienes periodos registrados.')
  expect(textoVacio(EN_CURSO)).toBe(
    'El orden de mérito de 2026B se publica al cierre del periodo.',
  )
  expect(textoVacio(FUERA)).toBe(
    'No figuras entre los tres primeros puestos de 2025B.',
  )
  expect(aniosDe(PERIODOS)).toEqual(['2026', '2025', '2024'])
})
