import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { PestanasRegistro } from './pestanas-registro'

// La página de calificaciones es `/`; asistencia, `/asistencia` (o sin ruta).
async function pintar(
  inicial: '/' | '/?curso=ISEE504' | '/asistencia',
  conAsistencia = true,
) {
  const raiz = createRootRoute({
    component: () => (
      <PestanasRegistro
        calificaciones="/"
        asistencia={conAsistencia ? '/asistencia' : undefined}
      />
    ),
  })
  const router = createRouter({
    routeTree: raiz.addChildren([
      createRoute({ getParentRoute: () => raiz, path: '/' }),
      createRoute({ getParentRoute: () => raiz, path: '/asistencia' }),
    ]),
    history: createMemoryHistory({ initialEntries: [inicial] }),
  })
  render(<RouterProvider router={router} />)
  await screen.findByRole('navigation')
}

it('atenúa asistencia: sin ruta no es enlace; calificaciones lleva aria-current', async () => {
  await pintar('/', false)
  expect(screen.getByRole('link', { name: 'Calificaciones' })).toHaveAttribute(
    'aria-current',
    'page',
  )
  expect(
    screen.queryByRole('link', { name: 'Asistencia' }),
  ).not.toBeInTheDocument()
  expect(screen.getByText('Asistencia')).toHaveAttribute(
    'aria-disabled',
    'true',
  )
})

it('con ruta, asistencia es un enlace y aria-current sigue a la URL', async () => {
  await pintar('/asistencia')
  expect(screen.getByRole('link', { name: 'Asistencia' })).toHaveAttribute(
    'aria-current',
    'page',
  )
  expect(
    screen.getByRole('link', { name: 'Calificaciones' }),
  ).not.toHaveAttribute('aria-current')
})

it('con ?curso= en la URL, la pestaña activa conserva aria-current', async () => {
  await pintar('/?curso=ISEE504')
  expect(screen.getByRole('link', { name: 'Calificaciones' })).toHaveAttribute(
    'aria-current',
    'page',
  )
})
