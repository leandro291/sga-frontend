import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  createMemoryHistory,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { HttpResponse, http } from 'msw'
import { expect, it, vi } from 'vitest'
import {
  BLOQUEADA,
  FORMULA,
  urlFormula,
} from '@/features/registro-notas/testing/formula'
import {
  DOCENTE,
  URL_SECCIONES,
} from '@/features/secciones-alumnos/testing/secciones'
import { server } from '@/testing/server'
import { routeTree } from './routeTree.gen'

vi.mock('@clerk/react', () => ({
  SignIn: () => null,
  useAuth: () => ({ userId: 'user_1' }),
  useClerk: () => ({ signOut: vi.fn() }),
}))

const yo = http.get('http://localhost:8000/api/v1/yo', () =>
  HttpResponse.json({
    persona_id: 2,
    nombres: 'Mario',
    apellido_paterno: 'Villanueva',
    apellido_materno: 'Salas',
    correo: 'mario.villanueva@unac.edu.pe',
    roles: ['docente'],
  }),
)
const secciones = http.get(URL_SECCIONES, () => HttpResponse.json(DOCENTE))

function crear(isSignedIn: boolean) {
  return createRouter({
    routeTree,
    context: { auth: { isSignedIn } },
    history: createMemoryHistory({ initialEntries: ['/notas'] }),
  })
}

function pintar() {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <RouterProvider router={crear(true)} />
    </QueryClientProvider>,
  )
}

it('notas sin sesión redirige a ingresar', async () => {
  const router = crear(false)
  await router.load()
  expect(router.state.location.pathname).toBe('/ingresar')
})

it('notas: abre la primera sección con su pestaña activa y, al elegir otra, carga su fórmula', async () => {
  // La sección 3 (ISEE302) abre primero; la 1 tiene la fórmula bloqueada.
  server.use(
    yo,
    secciones,
    http.get(urlFormula(3), () => HttpResponse.json(FORMULA)),
    http.get(urlFormula(1), () => HttpResponse.json(BLOQUEADA)),
  )
  pintar()
  expect(
    await screen.findByRole('heading', {
      level: 1,
      name: 'Registro de Notas · ISEE302 Física II 03S',
    }),
  ).toBeInTheDocument()
  const pestanas = screen.getByRole('navigation', { name: 'Ventanas abiertas' })
  expect(
    within(pestanas).getByRole('link', { name: 'Registro de Notas' }),
  ).toHaveAttribute('aria-current', 'page')
  expect(await screen.findByText('Fórmula vigente.')).toBeInTheDocument()

  fireEvent.click(screen.getByRole('button', { name: /01S/ }))
  expect(
    await screen.findByText('Notas publicadas: fórmula bloqueada.'),
  ).toBeInTheDocument()
  expect(
    screen.getByRole('heading', {
      level: 1,
      name: 'Registro de Notas · ISEE504 Sistemas Digitales 01S',
    }),
  ).toBeInTheDocument()
})

it('notas: si fallan las secciones avisa y, al reintentar sin secciones, lo dice', async () => {
  server.use(
    yo,
    http.get(URL_SECCIONES, () => HttpResponse.json({}, { status: 500 })),
  )
  pintar()
  expect(
    await screen.findByText('No se pudieron cargar tus secciones.'),
  ).toBeInTheDocument()
  server.use(
    http.get(URL_SECCIONES, () =>
      HttpResponse.json({ periodo: null, secciones: [] }),
    ),
  )
  fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }))
  expect(
    await screen.findByText('No tienes secciones en este periodo.'),
  ).toBeInTheDocument()
})
