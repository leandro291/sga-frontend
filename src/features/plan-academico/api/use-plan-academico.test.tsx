import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'
import { HttpResponse, http } from 'msw'
import type { ReactNode } from 'react'
import { expect, it, vi } from 'vitest'
import { server } from '@/testing/server'
import { PLAN, URL_PLAN } from '../testing/plan'
import { usePlanAcademico } from './use-plan-academico'

vi.mock('@clerk/react', () => ({ useAuth: () => ({ userId: 'user_1' }) }))

function usar() {
  return renderHook(() => usePlanAcademico(), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={new QueryClient()}>
        {children}
      </QueryClientProvider>
    ),
  })
}

it('plan académico: un 200 entrega el plan de una vez', async () => {
  server.use(http.get(URL_PLAN, () => HttpResponse.json(PLAN)))
  const { result } = usar()
  await waitFor(() => expect(result.current.isSuccess).toBe(true))
  expect(result.current.data?.cursos).toHaveLength(66)
  expect(result.current.data?.plan.nombre).toBe('Plan de estudios 2023')
})

it('plan académico: el código HTTP del error queda en error.cause', async () => {
  server.use(
    http.get(URL_PLAN, () =>
      HttpResponse.json({ detail: 'x' }, { status: 403 }),
    ),
  )
  const { result } = usar()
  await waitFor(() => expect(result.current.isError).toBe(true))
  expect(result.current.error?.cause).toBe(403)
})
