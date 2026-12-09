import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'
import { HttpResponse, http } from 'msw'
import type { ReactNode } from 'react'
import { expect, it, vi } from 'vitest'
import { server } from '@/testing/server'
import { URL_DEUDA } from '../testing/deuda'
import { useDeuda } from './use-deuda'

vi.mock('@clerk/react', () => ({ useAuth: () => ({ userId: 'user_1' }) }))

function usar() {
  return renderHook(() => useDeuda(), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={new QueryClient()}>
        {children}
      </QueryClientProvider>
    ),
  })
}

it.each([true, false])('deuda: un 200 entrega %s', async (valor) => {
  server.use(
    http.get(URL_DEUDA, () => HttpResponse.json({ deuda_pendiente: valor })),
  )
  const { result } = usar()
  await waitFor(() => expect(result.current.isSuccess).toBe(true))
  expect(result.current.data).toEqual({ deuda_pendiente: valor })
})

it('deuda: un 403 deja el código en error.cause', async () => {
  server.use(
    http.get(URL_DEUDA, () =>
      HttpResponse.json({ detail: 'No es estudiante.' }, { status: 403 }),
    ),
  )
  const { result } = usar()
  await waitFor(() => expect(result.current.isError).toBe(true))
  expect(result.current.error?.cause).toBe(403)
})
