import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  createMemoryHistory,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { render, screen } from '@testing-library/react'
import { HttpResponse, http } from 'msw'
import { expect, it, vi } from 'vitest'
import { server } from '@/testing/server'
import { routeTree } from './routeTree.gen'

vi.mock('@clerk/react', () => ({
  SignIn: () => null,
  useAuth: () => ({ userId: 'user_1' }),
  useClerk: () => ({ signOut: vi.fn() }),
}))

function crear(ruta: string, isSignedIn: boolean) {
  return createRouter({
    routeTree,
    context: { auth: { isSignedIn } },
    history: createMemoryHistory({ initialEntries: [ruta] }),
  })
}

async function destino(ruta: string, isSignedIn: boolean) {
  const router = crear(ruta, isSignedIn)
  await router.load()
  return router.state.location.pathname
}

it('sin sesión redirige a ingresar', async () => {
  expect(await destino('/', false)).toBe('/ingresar')
})

it('con sesión ingresar redirige al inicio', async () => {
  expect(await destino('/ingresar', true)).toBe('/')
})

const yo = http.get('http://localhost:8000/api/v1/yo', () =>
  HttpResponse.json({
    persona_id: 1,
    nombres: 'Alejandra',
    apellido_paterno: 'Quispe',
    apellido_materno: 'Rojas',
    correo: 'alejandra.quispe@unac.edu.pe',
    roles: ['estudiante'],
  }),
)

it('pantalla dentro de la barra', async () => {
  server.use(yo)
  render(
    <QueryClientProvider client={new QueryClient()}>
      <RouterProvider router={crear('/', true)} />
    </QueryClientProvider>,
  )
  const titulo = await screen.findByRole('heading', {
    level: 1,
    name: 'Espacio de trabajo',
  })
  expect(screen.getByRole('banner')).toBeInTheDocument()
  expect(screen.getByRole('main')).toContainElement(titulo)
})

it('matrícula sin periodo (404) muestra que no hay matrícula abierta', async () => {
  server.use(
    yo,
    http.get('http://localhost:8000/api/v1/matricula', () =>
      HttpResponse.json(
        { detail: 'No hay un periodo de matrícula.' },
        { status: 404 },
      ),
    ),
  )
  render(
    <QueryClientProvider client={new QueryClient()}>
      <RouterProvider router={crear('/matricula', true)} />
    </QueryClientProvider>,
  )
  expect(
    await screen.findByText('No hay matrícula abierta.'),
  ).toBeInTheDocument()
})
