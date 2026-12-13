import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'
import { HttpResponse, http } from 'msw'
import type { ReactNode } from 'react'
import { expect, it, vi } from 'vitest'
import { server } from '@/testing/server'
import { MERITO, URL_MERITO } from '../testing/merito'
import { useMerito } from './use-merito'

vi.mock('@clerk/react', () => ({ useAuth: () => ({ userId: 'user_1' }) }))

function usar() {
  return renderHook(() => useMerito(), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={new QueryClient()}>
        {children}
      </QueryClientProvider>
    ),
  })
}

it('merito: un 200 entrega los periodos y el acumulado', async () => {
  server.use(http.get(URL_MERITO, () => HttpResponse.json(MERITO)))
  const { result } = usar()
  await waitFor(() => expect(result.current.isSuccess).toBe(true))
  expect(result.current.data?.periodos).toHaveLength(5)
  expect(result.current.data?.promedio_acumulado).toBe(14.28)
})

it('merito: un error de red queda en error', async () => {
  server.use(http.get(URL_MERITO, () => HttpResponse.error()))
  const { result } = usar()
  await waitFor(() => expect(result.current.isError).toBe(true))
  expect(result.current.data).toBeUndefined()
})
