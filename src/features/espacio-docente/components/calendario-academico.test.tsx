import { render, screen, within } from '@testing-library/react'
import { expect, it } from 'vitest'
import { INICIO } from '../testing/inicio'
import { CalendarioAcademico } from './calendario-academico'

const { calendario } = INICIO

it('calendario: 8 eventos con su estado en texto', () => {
  render(<CalendarioAcademico eventos={calendario} />)
  expect(screen.getAllByRole('listitem')).toHaveLength(8)
  expect(screen.getAllByText('Terminado')).toHaveLength(5)
  expect(screen.getAllByText('En curso')).toHaveLength(1)
  expect(screen.getAllByText('Próximo')).toHaveLength(2)
})

it('calendario: un día se lee con el día de la semana y un rango, con el año', () => {
  render(<CalendarioAcademico eventos={calendario} />)
  const [matricula, clases, , , , , , unidad4] = screen.getAllByRole('listitem')
  expect(unidad4).toHaveTextContent('Fin del registro de la Unidad 4')
  expect(unidad4).toHaveTextContent('viernes 18 de diciembre')
  expect(unidad4).toHaveTextContent('Próximo')
  expect(clases).toHaveTextContent('31 de agosto al 19 de diciembre de 2026')
  expect(within(clases).getByText('En curso')).toBeVisible()
  expect(matricula).toHaveTextContent('Terminado')
})

it('calendario: sin eventos, el vacío', () => {
  render(<CalendarioAcademico eventos={[]} />)
  expect(screen.getByText('No hay eventos en el calendario.')).toBeVisible()
  expect(screen.queryByRole('listitem')).not.toBeInTheDocument()
})
