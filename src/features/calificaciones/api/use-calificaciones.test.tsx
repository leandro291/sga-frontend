import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'
import { HttpResponse, http } from 'msw'
import type { ReactNode } from 'react'
import { expect, it, vi } from 'vitest'
import { server } from '@/testing/server'
import { CALIFICACIONES, URL_CALIFICACIONES } from '../testing/calificaciones'
import { useCalificaciones } from './use-calificaciones'

vi.mock('@clerk/react', () => ({ useAuth: () => ({ userId: 'user_1' }) }))

function usar() {
  return renderHook(() => useCalificaciones(), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={new QueryClient()}>
        {children}
      </QueryClientProvider>
    ),
  })
}

it('useCalificaciones: un 200 entrega los periodos', async () => {
  server.use(
    http.get(URL_CALIFICACIONES, () => HttpResponse.json(CALIFICACIONES)),
  )
  const { result } = usar()
  await waitFor(() => expect(result.current.isSuccess).toBe(true))
  expect(result.current.data?.periodos.map((p) => p.periodo)).toStrictEqual([
    '2026B',
    '2026A',
  ])
})

it('useCalificaciones: un 500 lanza con el código en error.cause', async () => {
  server.use(
    http.get(URL_CALIFICACIONES, () => HttpResponse.json({}, { status: 500 })),
  )
  const { result } = usar()
  await waitFor(() => expect(result.current.isError).toBe(true))
  expect(result.current.error?.cause).toBe(500)
})
