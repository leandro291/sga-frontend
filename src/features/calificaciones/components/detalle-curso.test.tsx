import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { render, screen, within } from '@testing-library/react'
import { expect, it } from 'vitest'
import { DIGITALES, pendiente, vencida } from '../testing/calificaciones'
import { DetalleCurso } from './detalle-curso'

async function pintar(curso = DIGITALES, rutaAsistencia?: '/asistencia') {
  const router = createRouter({
    routeTree: createRootRoute({
      component: () => (
        <DetalleCurso curso={curso} rutaAsistencia={rutaAsistencia} />
      ),
    }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  render(<RouterProvider router={router} />)
  await screen.findByRole('heading', { level: 2 })
}

it('pinta la fórmula y la nota o el chip de cada evaluación', async () => {
  await pintar({
    ...DIGITALES,
    unidades: [
      vencida(1, 13, '2026-10-02'),
      pendiente(2, '2026-12-18'),
      vencida(3, null, '2026-11-27'),
      pendiente(4),
    ],
    evaluaciones: DIGITALES.evaluaciones.map((e, i) => ({
      ...e,
      nota: [13, null, null, 9][i],
    })),
  })
  expect(screen.getByText('=').closest('p')).toHaveTextContent(
    'PROM FINAL=25 % P1U1+25 % P1U2+25 % P1U3+25 % P1U4',
  )
  expect(screen.getByRole('columnheader', { name: 'Nota' })).toBeInTheDocument()
  const filas = (codigo: string) =>
    screen.getByRole('row', { name: new RegExp(codigo) })
  const nota = (codigo: string) =>
    within(filas(codigo)).getAllByRole('cell').at(-1)
  expect(nota('P1U1')).toHaveTextContent(/^13$/)
  expect(nota('P1U2')).toHaveTextContent('Pendiente · 18 dic')
  expect(nota('P1U3')).toHaveTextContent('Sin nota · cuenta 0')
  // Una nota guardada sale aunque su unidad siga abierta.
  expect(nota('P1U4')).toHaveTextContent('09 desaprobatoria')
  expect(filas('P1U1')).toHaveTextContent('Práctica calificada 1 · Unidad 1')
  expect(screen.getByRole('row', { name: /^Total/ })).toHaveTextContent('100 %')
  // Tarjetas U1–U4 y PROM FINAL (nulo).
  const tarjetas = screen.getAllByRole('term').map((t) => t.textContent)
  expect(tarjetas).toStrictEqual(['U1', 'U2', 'U3', 'U4', 'PROM FINAL'])
})

it('enlaza al material del curso y a asistencia solo si tiene ruta', async () => {
  await pintar()
  const nav = screen.getByRole('navigation', {
    name: 'Este curso en otras ventanas',
  })
  expect(
    within(nav).getByRole('link', { name: /Sílabo y material/ }),
  ).toHaveAttribute('href', '/material?curso=ISEE504')
  expect(
    within(nav).queryByRole('link', { name: /Asistencia/ }),
  ).not.toBeInTheDocument()
})
