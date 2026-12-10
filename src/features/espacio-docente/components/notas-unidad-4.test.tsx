import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { INICIO } from '../testing/inicio'
import type { RutasDocente } from './mis-secciones'
import { NotasUnidad4 } from './notas-unidad-4'

const { secciones } = INICIO

async function pintar(lista = secciones, rutas: RutasDocente = {}) {
  const router = createRouter({
    routeTree: createRootRoute({
      component: () => <NotasUnidad4 secciones={lista} rutas={rutas} />,
    }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  render(<RouterProvider router={router} />)
  await screen.findByRole('heading', { level: 2 })
}

it('notas U4: el plazo y una fila por sección con sus días completos y el aula, sin conteos', async () => {
  await pintar()
  expect(screen.getByText('Plazo: 18 dic')).toBeVisible()
  const filas = screen.getAllByRole('listitem')
  expect(filas).toHaveLength(3)
  expect(filas[1]).toHaveTextContent('ISEE504 Sistemas Digitales · 01S')
  expect(filas[1]).toHaveTextContent('Martes y miércoles · Aula 302')
  expect(filas[2]).toHaveTextContent('Jueves · Aula 302')
  expect(filas[0]).toHaveTextContent('ISEE302 Física II · 03S')
  expect(filas[0]).toHaveTextContent('Viernes · Aula 108')
  expect(screen.queryByText(/ de \d+/)).toBeNull()
})

it('notas U4: con la ruta de notas, cada fila es un enlace', async () => {
  await pintar(secciones, { notas: '/horario' })
  const enlaces = screen.getAllByRole('link')
  expect(enlaces).toHaveLength(3)
  expect(enlaces[0]).toHaveAttribute('href', '/horario')
})

it('notas U4: sin la ruta de notas, las filas no son enlaces', async () => {
  await pintar()
  expect(screen.queryByRole('link')).not.toBeInTheDocument()
  expect(screen.getAllByText('(disponible pronto)')).toHaveLength(3)
})

it('notas U4: sin secciones, el vacío', async () => {
  await pintar([])
  expect(screen.getByText('No tienes secciones este periodo.')).toBeVisible()
})
