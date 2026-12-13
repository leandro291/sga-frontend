import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'
import { HttpResponse, http } from 'msw'
import type { ReactNode } from 'react'
import { expect, it, vi } from 'vitest'
import { server } from '@/testing/server'
import { ASISTENCIA, URL_ASISTENCIA } from '../testing/asistencia'
import { useAsistenciaEstudiante } from './use-asistencia'

vi.mock('@clerk/react', () => ({ useAuth: () => ({ userId: 'user_1' }) }))

function pintar() {
  return renderHook(() => useAsistenciaEstudiante(), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={new QueryClient()}>
        {children}
      </QueryClientProvider>
    ),
  })
}

it('lee la asistencia del periodo en curso', async () => {
  server.use(http.get(URL_ASISTENCIA, () => HttpResponse.json(ASISTENCIA)))
  const { result } = pintar()
  await waitFor(() => expect(result.current.data).toEqual(ASISTENCIA))
})

it.each([403, 500])(
  'un %s deja el código en cause y no reintenta',
  async (status) => {
    let pedidos = 0
    server.use(
      http.get(URL_ASISTENCIA, () => {
        pedidos++
        return HttpResponse.json({}, { status })
      }),
    )
    const { result } = pintar()
    await waitFor(() => expect(result.current.isError).toBe(true))
    expect(result.current.error?.cause).toBe(status)
    expect(pedidos).toBe(1)
  },
)
