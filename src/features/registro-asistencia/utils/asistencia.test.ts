import { expect, it } from 'vitest'
import { ALUMNOS } from '../testing/asistencia'
import {
  conBorrador,
  faltantesComoAsistio,
  sinMarcar,
  totales,
} from './asistencia'

it('el borrador va encima de lo guardado; «los que faltan» no toca a quien ya tiene marca', () => {
  const alumnos = conBorrador(ALUMNOS, { 11: 'F' })
  expect(alumnos.map((a) => a.estado)).toEqual(['F', null, null])
  expect(sinMarcar(alumnos)).toHaveLength(2)
  expect(faltantesComoAsistio(alumnos)).toEqual({ 12: 'A', 13: 'A' })
  expect(totales(alumnos)).toEqual({ A: 0, T: 0, F: 1, J: 0 })
})
