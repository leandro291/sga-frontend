import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { INICIO } from '../testing/inicio'
import { ClaseDeAhora } from './clase-de-ahora'

const { clases, secciones } = INICIO
const sinAhora = clases.map((c) => ({ ...c, estado: 'terminada' as const }))

async function pintar(lista = clases, ruta?: '/horario') {
  const router = createRouter({
    routeTree: createRootRoute({
      component: () => (
        <>
          <h1>página</h1>
          <ClaseDeAhora clases={lista} secciones={secciones} ruta={ruta} />
        </>
      ),
    }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  render(<RouterProvider router={router} />)
  await screen.findByRole('heading', { level: 1 })
}

it('tu clase de ahora: chip con la hora de fin, curso con código y sección, detalle y botón', async () => {
  await pintar(clases, '/horario')
  expect(
    screen.getByRole('region', { name: 'Tu clase de ahora' }),
  ).toBeVisible()
  expect(screen.getByText('Hasta las 13:00')).toBeVisible()
  expect(screen.getByText('ISEE504 Sistemas Digitales · 02S')).toBeVisible()
  expect(
    screen.getByText('(P) Práctica · 09:40 a 13:00 · Aula 302'),
  ).toBeVisible()
  expect(
    screen.getByRole('link', { name: 'Tomar asistencia' }),
  ).toHaveAttribute('href', '/horario')
})

it('tu clase de ahora: sin ruta, el botón sale atenuado con su motivo', async () => {
  await pintar()
  expect(screen.queryByRole('link')).not.toBeInTheDocument()
  expect(screen.getByText('Tomar asistencia · Disponible pronto')).toBeVisible()
})

it('tu clase de ahora: sin clase «ahora», la tarjeta no está', async () => {
  await pintar(sinAhora, '/horario')
  expect(screen.queryByRole('region')).not.toBeInTheDocument()
})
