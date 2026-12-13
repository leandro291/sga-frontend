import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  Link,
  RouterProvider,
} from '@tanstack/react-router'
import { render, screen, within } from '@testing-library/react'
import { expect, it } from 'vitest'
import { ClasesDeHoy, PIE_ENLACE } from '@/components/clases-de-hoy'
import { INICIO } from '../testing/inicio'

const { fecha, hora, clases } = INICIO

// El enlace es de TanStack Router: se monta dentro de un router de una sola ruta.
async function pintar(lista = clases) {
  const router = createRouter({
    routeTree: createRootRoute({
      component: () => (
        <ClasesDeHoy
          fecha={fecha}
          hora={hora}
          clases={lista}
          pie={
            <Link to="/horario" className={PIE_ENLACE}>
              Ver programación horaria
            </Link>
          }
        />
      ),
    }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  render(<RouterProvider router={router} />)
  await screen.findByRole('heading', { level: 2 })
}
const enlace = () =>
  screen.getByRole('link', { name: 'Ver programación horaria' })

it('clases de hoy: «Ahora» solo en la actual y «terminada» en la que acabó', async () => {
  await pintar()
  expect(screen.getByText('Jue 3 dic · 11:20')).toBeInTheDocument()
  const filas = screen.getAllByRole('listitem')
  expect(filas).toHaveLength(4)
  expect(filas[0]).toHaveTextContent('(T) Teoría · Aula 302 · 02S · terminada')
  expect(
    within(filas[1]).getByText('Ahora · termina a las 13:00'),
  ).toBeVisible()
  expect(filas[3]).toHaveTextContent(
    '(L) Laboratorio · Lab. de Cómputo 3 · 90G',
  )
  expect(screen.getAllByText(/Ahora/)).toHaveLength(1)
  expect(screen.getAllByText(/terminada/)).toHaveLength(1)
  expect(enlace()).toHaveAttribute('href', '/horario')
})

it('clases de hoy: sin clases, el vacío y el enlace al horario', async () => {
  await pintar([])
  expect(screen.getByText('No tienes clases hoy.')).toBeInTheDocument()
  expect(screen.queryByRole('listitem')).not.toBeInTheDocument()
  expect(enlace()).toHaveAttribute('href', '/horario')
})
