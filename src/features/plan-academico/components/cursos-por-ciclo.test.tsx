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

it('«Habilitados» deja solo los habilitados y abre sus ciclos', () => {
  montar()
  fireEvent.click(screen.getByRole('button', { name: /^Habilitados/ }))
  expect(codigos()).toEqual([
    'ISEE304',
    'ISEE406',
    'ISEE6E1',
    'ISEE904',
    'ISEE1003',
  ])
  expect(grupo('03')).toBeDisabled()
  expect(grupo('03')).toHaveAttribute('aria-expanded', 'true')
  expect(screen.getByRole('button', { name: /^Todos/ })).toHaveTextContent('66')
})

it('busca por nombre sin tildes y «Quitar filtros» lo deja todo como estaba', () => {
  montar()
  fireEvent.change(screen.getByRole('searchbox'), {
    target: { value: 'discreta' },
  })
  expect(codigos()).toEqual(['ISEE304'])

  fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'zzz' } })
  expect(
    screen.getByText('Ningún curso coincide con el filtro.'),
  ).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Quitar filtros' }))
  expect(screen.getByRole('searchbox')).toHaveValue('')
  expect(codigos()).toHaveLength(5)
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
