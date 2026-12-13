import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { UltimoTramite } from './ultimo-tramite'

it('fijos: el trámite muestra 3 pasos hechos y «Finalizado» pendiente', () => {
  render(<UltimoTramite />)
  expect(screen.getByText('En proceso')).toBeInTheDocument()
  expect(screen.getAllByRole('listitem')).toHaveLength(4)
  expect(screen.getAllByText('Hecho:', { exact: false })).toHaveLength(3)
  expect(screen.getAllByText('pendiente')).toHaveLength(1)
  expect(screen.getByText('Finalizado').closest('li')).toHaveTextContent(
    'pendiente',
  )
})
