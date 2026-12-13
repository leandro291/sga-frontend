import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import { HttpResponse, http } from 'msw'
import type { ReactNode } from 'react'
import { afterEach, expect, it, vi } from 'vitest'
import { server } from '@/testing/server'
import { useReconocimiento } from './use-reconocimiento'

const URL_RECONOCIMIENTO =
  'http://localhost:8000/api/v1/estudiante/merito/2026A/reconocimiento'

function usar() {
  const cliente = new QueryClient()
  return renderHook(() => useReconocimiento(), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={cliente}>{children}</QueryClientProvider>
    ),
  })
}

afterEach(() => vi.restoreAllMocks())

it('reconocimiento: un 200 PDF da una URL blob: y el nombre', async () => {
  const crear = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:x')
  server.use(
    http.get(
      URL_RECONOCIMIENTO,
      () =>
        new HttpResponse(new Blob(['%PDF-1.7']), {
          headers: { 'Content-Type': 'application/pdf' },
        }),
    ),
  )
  const { result } = usar()
  act(() => result.current.mutate({ periodo: '2026A' }))
  await waitFor(() => expect(result.current.isSuccess).toBe(true))
  expect(result.current.data).toEqual({
    url: 'blob:x',
    nombre: 'Reconocimiento_2026A.pdf',
  })
  expect(crear).toHaveBeenCalledWith(expect.any(Blob))
})

it('reconocimiento: un 404 deja el error con el código', async () => {
  server.use(
    http.get(URL_RECONOCIMIENTO, () =>
      HttpResponse.json({ detail: 'Fuera del podio.' }, { status: 404 }),
    ),
  )
  const { result } = usar()
  act(() => result.current.mutate({ periodo: '2026A' }))
  await waitFor(() => expect(result.current.isError).toBe(true))
  expect(result.current.error?.cause).toBe(404)
})
