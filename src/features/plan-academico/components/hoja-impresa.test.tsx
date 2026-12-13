import { render, screen, within } from '@testing-library/react'
import { expect, it } from 'vitest'
import { PLAN } from '../testing/plan'
import { HojaImpresa } from './hoja-impresa'

it('la hoja solo sale al imprimir y lleva alumno, plan, promedio y un renglón por ciclo', () => {
  render(<HojaImpresa plan={PLAN} alumno="Alejandra Quispe Rojas" />)
  const hoja = screen.getByRole('region', { name: 'Hoja para imprimir' })
  expect(hoja).toHaveClass('hidden', 'print:block')
  expect(hoja).toHaveTextContent('Alejandra Quispe Rojas')
  expect(hoja).toHaveTextContent('2415210318')
  expect(hoja).toHaveTextContent('Plan de estudios 2023')
  expect(hoja).toHaveTextContent('14.37')
  expect(within(hoja).getAllByRole('row')).toHaveLength(11)
  expect(
    within(hoja).getByRole('row', { name: /Ciclo 05 · Quinto/ }),
  ).toHaveTextContent('20')
  expect(within(hoja).queryByRole('button')).not.toBeInTheDocument()
})
