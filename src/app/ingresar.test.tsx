import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  createMemoryHistory,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { render, screen } from '@testing-library/react'
import { HttpResponse, http } from 'msw'
import { expect, it, vi } from 'vitest'
import {
  INICIO as INICIO_DOCENTE,
  URL_INICIO as URL_INICIO_DOCENTE,
} from '@/features/espacio-docente/testing/inicio'
import {
  INICIO,
  URL_INICIO,
} from '@/features/espacio-estudiante/testing/inicio'
import { server } from '@/testing/server'
import { routeTree } from './routeTree.gen'

vi.mock('@clerk/react', () => ({
  useAuth: () => ({ userId: 'user_1' }),
  useClerk: () => ({ signOut: vi.fn() }),
}))

it.each([
  ['estudiante', URL_INICIO, INICIO, 'Mi último trámite'],
  ['docente', URL_INICIO_DOCENTE, INICIO_DOCENTE, 'Mis secciones · 2026B'],
])(
  'con sesión, /ingresar lleva al %s a su portada',
  async (rol, url, portada, bloque) => {
    server.use(
      http.get('http://localhost:8000/api/v1/yo', () =>
        HttpResponse.json({
          persona_id: 1,
          nombres: 'Nombre',
          apellido_paterno: 'Paterno',
          apellido_materno: 'Materno',
          correo: 'demo@unac.edu.pe',
          roles: [rol],
        }),
      ),
      http.get(url, () => HttpResponse.json(portada)),
    )
    const router = createRouter({
      routeTree,
      context: { auth: { isSignedIn: true } },
      history: createMemoryHistory({ initialEntries: ['/ingresar'] }),
    })
    render(
      <QueryClientProvider client={new QueryClient()}>
        <RouterProvider router={router} />
      </QueryClientProvider>,
    )
    expect(
      await screen.findByRole('region', { name: bloque }),
    ).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/')
  },
)
