import { render, screen, within } from '@testing-library/react'
import { expect, it } from 'vitest'
import { MATRICULA } from '../testing/matricula'
import { CabeceraMatricula } from './cabecera-matricula'

it('pinta los 6 datos de la matrícula de Alejandra, sin estado ni sede', () => {
  render(<CabeceraMatricula matricula={MATRICULA} />)
  const [escritorio] = screen.getAllByRole('region', {
    name: 'Cabecera de la matrícula',
  })
  const datos = within(escritorio)
    .getAllByRole('definition')
    .map((dd) => dd.textContent)
  expect(datos).toEqual([
    '52-1068204',
    '2027A',
    'Regular',
    '15 al 26 de marzo de 2027',
    'Plan de estudios 2023',
    'No · S/ 120.00',
  ])
})
