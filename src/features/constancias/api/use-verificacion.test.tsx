import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'
import { HttpResponse, http } from 'msw'
import type { ReactNode } from 'react'
import { expect, it, vi } from 'vitest'
import { server } from '@/testing/server'
import { useVerificacion } from './use-verificacion'

const URL_VERIFICAR = 'http://localhost:8000/api/v1/verificar/abc123'
const DATOS = {
  titular: 'Alejandra Quispe Rojas',
  emitido_en: '2026-12-03T10:15:00-05:00',
}

function usar() {
  return renderHook(() => useVerificacion('abc123'), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={new QueryClient()}>
        {children}
      </QueryClientProvider>
    ),
  })
}

it('verificación: un 200 entrega titular y fecha, sin Authorization', async () => {
  const encabezado = vi.fn()
  server.use(
    http.get(URL_VERIFICAR, ({ request }) => {
      encabezado(request.headers.get('Authorization'))
      return HttpResponse.json(DATOS)
    }),
  )
  const { result } = usar()
  await waitFor(() => expect(result.current.isSuccess).toBe(true))
  expect(result.current.data).toEqual(DATOS)
  expect(encabezado).toHaveBeenCalledWith(null)
})

it.each([404, 500])(
  'verificación: un %i deja el código en error.cause',
  async (estado) => {
    server.use(
      http.get(URL_VERIFICAR, () =>
        HttpResponse.json({ detail: 'x' }, { status: estado }),
      ),
    )
    const { result } = usar()
    await waitFor(() => expect(result.current.isError).toBe(true))
    expect(result.current.error?.cause).toBe(estado)
  },
)
