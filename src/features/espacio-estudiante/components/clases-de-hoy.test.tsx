import { render, screen, within } from '@testing-library/react'
import { expect, it } from 'vitest'
import { INICIO } from '../testing/inicio'
import { ClasesDeHoy } from './clases-de-hoy'

const { fecha, hora, clases } = INICIO

it('clases de hoy: «Ahora» solo en la actual y «terminada» en la que acabó', () => {
  render(<ClasesDeHoy fecha={fecha} hora={hora} clases={clases} />)
  expect(screen.getByText('Jue 3 dic · 11:20')).toBeInTheDocument()
  const filas = screen.getAllByRole('listitem')
  expect(filas).toHaveLength(4)
  expect(filas[0]).toHaveTextContent('(T) Teoría · Aula 302 · 02S · terminada')
  expect(
    within(filas[1]).getByText('Ahora · termina a las 13:00'),
  ).toBeVisible()
  expect(filas[3]).toHaveTextContent(
    '(L) Laboratorio · Lab. de Cómputo 3 · 90G',
  )
  expect(screen.getAllByText(/Ahora/)).toHaveLength(1)
  expect(screen.getAllByText(/terminada/)).toHaveLength(1)
})

it('clases de hoy: sin clases, el vacío', () => {
  render(<ClasesDeHoy fecha={fecha} hora={hora} clases={[]} />)
  expect(screen.getByText('No tienes clases hoy.')).toBeInTheDocument()
  expect(screen.queryByRole('listitem')).not.toBeInTheDocument()
})
