import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { render, screen, within } from '@testing-library/react'
import { expect, it } from 'vitest'
import { INICIO } from '../testing/inicio'
import { MisSecciones, type RutasDocente } from './mis-secciones'

const { secciones } = INICIO

// Los enlaces son de TanStack Router: se monta dentro de un router de una sola ruta.
async function pintar(lista = secciones, rutas: RutasDocente = {}) {
  const router = createRouter({
    routeTree: createRootRoute({
      component: () => (
        <MisSecciones periodo="2026B" secciones={lista} rutas={rutas} />
      ),
    }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  render(<RouterProvider router={router} />)
  await screen.findByRole('heading', { level: 2 })
}

it('secciones: título con el periodo y una fila por sección, con código, sección y horario con aula', async () => {
  await pintar()
  expect(
    screen.getByRole('heading', { name: 'Mis secciones · 2026B' }),
  ).toBeVisible()
  expect(screen.getAllByRole('columnheader').map((c) => c.textContent)).toEqual(
    ['Curso', 'Horario', 'Abrir'],
  )
  const filas = screen.getAllByRole('row')
  expect(filas).toHaveLength(4)
  expect(filas[3]).toHaveTextContent('ISEE504 · Sistemas Digitales')
  expect(filas[3]).toHaveTextContent('Sección 02S')
  expect(filas[3]).toHaveTextContent('(T) Jue 08:00 a 09:40 · Aula 302')
  expect(filas[3]).toHaveTextContent('(P) Jue 09:40 a 13:00 · Aula 302')
  expect(filas[1]).toHaveTextContent('(L) Vie 11:20 a 13:00 · Lab. de Física 1')
})

it('secciones: con ruta el acceso es un enlace; sin ella, texto sin enlace', async () => {
  await pintar(secciones, { material: '/horario' })
  const enlaces = screen.getAllByRole('link')
  expect(enlaces).toHaveLength(3)
  expect(enlaces[0]).toHaveAccessibleName('Material de Física II 03S')
  expect(enlaces[0]).toHaveAttribute('href', '/horario')
  expect(screen.queryByRole('link', { name: /Notas/ })).toBeNull()
  expect(screen.queryByRole('link', { name: /Asistencia/ })).toBeNull()
  expect(within(screen.getAllByRole('row')[1]).getByText('Notas')).toBeVisible()
})

it('secciones: sin secciones, el vacío', async () => {
  await pintar([])
  expect(screen.getByText('No tienes secciones este periodo.')).toBeVisible()
  expect(screen.queryByRole('table')).not.toBeInTheDocument()
})
