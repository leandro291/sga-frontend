import { render, screen, within } from '@testing-library/react'
import { expect, it } from 'vitest'
import { INICIO } from '../testing/inicio'
import { CalendarioAcademico } from './calendario-academico'

const { calendario } = INICIO

it('calendario: 8 eventos con su estado escrito en la nota', () => {
  render(<CalendarioAcademico eventos={calendario} />)
  const filas = screen.getAllByRole('listitem')
  expect(filas).toHaveLength(8)
  const con = (estado: string) =>
    filas.filter((f) => f.textContent?.endsWith(`· ${estado}`))
  expect(con('Terminado')).toHaveLength(5)
  expect(con('En curso')).toHaveLength(1)
  expect(con('Próximo')).toHaveLength(2)
})

it('calendario: la U4 sale «18 · dic» y «Próximo»; un rango, con el año', () => {
  render(<CalendarioAcademico eventos={calendario} />)
  const filas = screen.getAllByRole('listitem')
  const unidad4 = filas[7]
  expect(within(unidad4).getByText('18')).toBeVisible()
  expect(within(unidad4).getByText('dic')).toBeVisible()
  expect(unidad4).toHaveTextContent('Fin del registro de la Unidad 4')
  expect(unidad4).toHaveTextContent('viernes 18 de diciembre · Próximo')
  expect(filas[1]).toHaveTextContent(
    '31 de agosto al 19 de diciembre de 2026 · En curso',
  )
  expect(filas[0]).toHaveTextContent('17 al 28 de agosto de 2026 · Terminado')
})

it('calendario: sin eventos, el vacío', () => {
  render(<CalendarioAcademico eventos={[]} />)
  expect(screen.getByText('No hay eventos en el calendario.')).toBeVisible()
  expect(screen.queryByRole('listitem')).not.toBeInTheDocument()
})
