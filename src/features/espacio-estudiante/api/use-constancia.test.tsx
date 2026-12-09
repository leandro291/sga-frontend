import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import { HttpResponse, http } from 'msw'
import type { ReactNode } from 'react'
import { afterEach, expect, it, vi } from 'vitest'
import { server } from '@/testing/server'
import { useConstancia } from './use-constancia'

const URL_CONSTANCIA = 'http://localhost:8000/api/v1/estudiante/constancia'
const NOMBRE = 'Constancia_Matricula_2026B_52-1041877.pdf'

function usar() {
  const cliente = new QueryClient()
  return renderHook(() => useConstancia(), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={cliente}>{children}</QueryClientProvider>
    ),
  })
}

afterEach(() => vi.restoreAllMocks())

it('constancia: un 200 PDF da una URL blob: y el nombre', async () => {
  const crear = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:x')
  server.use(
    http.get(
      URL_CONSTANCIA,
      () =>
        new HttpResponse(new Blob(['%PDF-1.7']), {
          headers: { 'Content-Type': 'application/pdf' },
        }),
    ),
  )
  const { result } = usar()
  act(() => result.current.mutate(NOMBRE))
  await waitFor(() => expect(result.current.isSuccess).toBe(true))
  expect(result.current.data).toEqual({ url: 'blob:x', nombre: NOMBRE })
  expect(crear).toHaveBeenCalledWith(expect.any(Blob))
})

it('constancia: un 404 deja el error con el código', async () => {
  server.use(
    http.get(URL_CONSTANCIA, () =>
      HttpResponse.json({ detail: 'Sin matrícula.' }, { status: 404 }),
    ),
  )
  const { result } = usar()
  act(() => result.current.mutate(NOMBRE))
  await waitFor(() => expect(result.current.isError).toBe(true))
  expect(result.current.error?.cause).toBe(404)
})
