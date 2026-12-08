import { createMemoryHistory, createRouter } from '@tanstack/react-router'
import { expect, it, vi } from 'vitest'
import { routeTree } from './routeTree.gen'

vi.mock('@clerk/react')

async function destino(ruta: string, isSignedIn: boolean) {
  const router = createRouter({
    routeTree,
    context: { auth: { isSignedIn } },
    history: createMemoryHistory({ initialEntries: [ruta] }),
  })
  await router.load()
  return router.state.location.pathname
}

it('sin sesión redirige a ingresar', async () => {
  expect(await destino('/', false)).toBe('/ingresar')
})

it('con sesión ingresar redirige al inicio', async () => {
  expect(await destino('/ingresar', true)).toBe('/')
})
