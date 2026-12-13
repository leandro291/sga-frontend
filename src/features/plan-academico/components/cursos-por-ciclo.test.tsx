import { fireEvent, render, screen, within } from '@testing-library/react'
import { expect, it } from 'vitest'
import { CURSOS, PLAN } from '../testing/plan'
import { CursosPorCiclo } from './cursos-por-ciclo'

function montar(alElegir: (codigo: string) => void = () => {}) {
  render(
    <CursosPorCiclo
      ciclos={PLAN.ciclos}
      cursos={CURSOS}
      cicloActual={5}
      elegido="ISEE501"
      alElegir={alElegir}
    />,
  )
}
const codigos = () =>
  screen
    .getAllByRole('row')
    .map((f) => f.querySelector('td')?.textContent)
    .filter(Boolean)
const grupo = (n: string) =>
  screen.getByRole('button', { name: new RegExp(`^Ciclo ${n} ·`) })

it('abre el ciclo actual y pliega o expande los demás', () => {
  montar()
  expect(grupo('05')).toHaveAttribute('aria-expanded', 'true')
  expect(grupo('01')).toHaveAttribute('aria-expanded', 'false')
  expect(codigos()).toEqual([
    'ISEE501',
    'ISEE502',
    'ISEE503',
    'ISEE504',
    'ISEE505',
  ])
  expect(screen.getByRole('row', { current: true })).toHaveTextContent(
    'ISEE501',
  )

  fireEvent.click(grupo('01'))
  expect(codigos()).toContain('ISEG101')
  fireEvent.click(
    screen.getByRole('button', { name: 'Expandir todos los ciclos' }),
  )
  expect(codigos()).toHaveLength(66)
  fireEvent.click(
    screen.getByRole('button', { name: 'Contraer todos los ciclos' }),
  )
  expect(codigos()).toEqual([])
})

it('elegir un curso o un requisito avisa su código', () => {
  const elegidos: string[] = []
  montar((c) => elegidos.push(c))
  const fila = screen.getByRole('row', { current: true })
  fireEvent.click(
    within(fila).getByRole('button', {
      name: 'Costos y Presupuesto',
    }),
  )
  fireEvent.click(
    screen.getByRole('button', { name: 'ISEE405, aprobado. Ver detalle' }),
  )
  expect(elegidos).toEqual(['ISEE501', 'ISEE405'])
})
