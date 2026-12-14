import { fireEvent, render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { PLAN } from '../testing/plan'
import { PlanMovil } from './plan-movil'

it('abre en el ciclo actual con una tarjeta por curso y cambia de ciclo', () => {
  render(<PlanMovil plan={PLAN} />)
  expect(screen.getByText('Ciclo actual: 05 - Quinto')).toBeInTheDocument()
  expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(
    'Ciclo 05 · Quinto',
  )
  expect(screen.getAllByRole('article')).toHaveLength(5)
  expect(screen.getAllByText(/Requisitos:/)).toHaveLength(5)

  const marcas = screen.getByRole('group', { name: 'Elegir ciclo' })
  expect(marcas.children).toHaveLength(10)
  expect(
    screen.getByRole('button', { name: 'Ciclo 01, aprobado' }),
  ).toBeInTheDocument()
  expect(
    screen.getByRole('button', { name: 'Ciclo 05, en curso' }),
  ).toHaveAttribute('aria-pressed', 'true')

  fireEvent.click(screen.getByRole('button', { name: 'Ciclo 03, por llevar' }))
  expect(screen.getAllByRole('article')).toHaveLength(7)
  expect(screen.getByText('Requisitos listos')).toBeInTheDocument()
  expect(screen.queryByRole('searchbox')).not.toBeInTheDocument()
})
