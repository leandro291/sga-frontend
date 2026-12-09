import { render, screen, within } from '@testing-library/react'
import { expect, it } from 'vitest'
import type { components } from '@/lib/api/schema'
import { CabeceraMatricula } from './cabecera-matricula'

const MATRICULA: components['schemas']['Matricula'] = {
  periodo: '2027A',
  plazo_inicio: '2027-03-15',
  plazo_fin: '2027-03-26',
  plan: 'Plan de estudios 2023',
  sede: 'Callao',
  deuda_pendiente: true,
  numero: '52-1068204',
  estado: 'borrador',
  cursos: [],
}

it('pinta los 8 datos de la matrícula de Alejandra', () => {
  render(<CabeceraMatricula matricula={MATRICULA} />)
  const [escritorio] = screen.getAllByRole('region', {
    name: 'Cabecera de la matrícula',
  })
  const datos = within(escritorio)
    .getAllByRole('definition')
    .map((dd) => dd.textContent)
  expect(datos).toEqual([
    'Borrador',
    '52-1068204',
    '2027A',
    'Regular',
    '15 al 26 de marzo de 2027',
    'Plan de estudios 2023',
    'Callao',
    'No · S/ 120.00',
  ])
})
