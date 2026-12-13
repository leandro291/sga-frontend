import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { INICIO } from '../testing/inicio'
import { TomarAsistencia } from './tomar-asistencia'

const { clases } = INICIO
const sinAhora = clases.map((c) => ({ ...c, estado: 'terminada' as const }))

async function pintar(
  lista = clases,
  ruta?: '/horario',
  variante?: 'pie' | 'boton',
) {
  const router = createRouter({
    routeTree: createRootRoute({
      component: () => (
        <TomarAsistencia clases={lista} ruta={ruta} variante={variante} />
      ),
    }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  render(<RouterProvider router={router} />)
  await screen.findByText(/Tomar asistencia/)
}

it('tomar asistencia: con clase «ahora» y ruta, es un enlace con el curso y la sección', async () => {
  await pintar(clases, '/horario')
  const enlace = screen.getByRole('link')
  expect(enlace).toHaveAttribute('href', '/horario')
  expect(enlace).toHaveTextContent('Sistemas Digitales · 02S')
})

it('tomar asistencia: sin ruta, atenuado con «Disponible pronto» y sin enlace', async () => {
  await pintar(clases)
  expect(screen.queryByRole('link')).not.toBeInTheDocument()
  expect(
    screen.getByText('Sistemas Digitales · 02S · Disponible pronto'),
  ).toBeVisible()
})

it('tomar asistencia: sin clase «ahora», dice que no hay una en curso aunque haya ruta', async () => {
  await pintar(sinAhora, '/horario')
  expect(screen.queryByRole('link')).not.toBeInTheDocument()
  expect(screen.getByText('No hay una clase en curso')).toBeVisible()
})

it('tomar asistencia (botón): con clase «ahora» y ruta, un enlace «Tomar asistencia»', async () => {
  await pintar(clases, '/horario', 'boton')
  expect(
    screen.getByRole('link', { name: 'Tomar asistencia' }),
  ).toHaveAttribute('href', '/horario')
})

it('tomar asistencia (botón): sin ruta, atenuado con «Disponible pronto» y sin enlace', async () => {
  await pintar(clases, undefined, 'boton')
  expect(screen.queryByRole('link')).not.toBeInTheDocument()
  expect(screen.getByText('Tomar asistencia · Disponible pronto')).toBeVisible()
})
