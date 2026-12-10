import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'
import { HttpResponse, http } from 'msw'
import type { ReactNode } from 'react'
import { expect, it, vi } from 'vitest'
import { server } from '@/testing/server'
import { ALUMNOS, urlAlumnos } from '../testing/secciones'
import { useAlumnos } from './use-alumnos'

vi.mock('@clerk/react', () => ({ useAuth: () => ({ userId: 'user_1' }) }))

function usar(id: number | undefined) {
  return renderHook(() => useAlumnos(id), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={new QueryClient()}>
        {children}
      </QueryClientProvider>
    ),
  })
}

it('alumnos: un 200 entrega la lista de la sección pedida', async () => {
  server.use(http.get(urlAlumnos(2), () => HttpResponse.json(ALUMNOS)))
  const { result } = usar(2)
  await waitFor(() => expect(result.current.isSuccess).toBe(true))
  expect(result.current.data).toEqual(ALUMNOS)
})

it('alumnos: un 403 (sección ajena) deja el código en error.cause', async () => {
  server.use(
    http.get(urlAlumnos(9), () =>
      HttpResponse.json(
        { detail: 'No tienes permiso para entrar aquí.' },
        { status: 403 },
      ),
    ),
  )
  const { result } = usar(9)
  await waitFor(() => expect(result.current.isError).toBe(true))
  expect(result.current.error?.cause).toBe(403)
})

it('alumnos: sin sección elegida no pide nada', () => {
  const { result } = usar(undefined)
  expect(result.current.fetchStatus).toBe('idle')
})
