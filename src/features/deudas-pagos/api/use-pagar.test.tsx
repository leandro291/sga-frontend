import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'
import { HttpResponse, http } from 'msw'
import type { ReactNode } from 'react'
import { afterEach, expect, it, vi } from 'vitest'
import { server } from '@/testing/server'
import { urlPagar } from '../testing/deuda'
import { usePagar } from './use-pagar'

afterEach(() => vi.unstubAllGlobals())

function pagar() {
  // jsdom no navega: se sustituye la navegación.
  const ir = vi.fn()
  vi.stubGlobal('location', { assign: ir })
  const { result } = renderHook(() => usePagar(), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={new QueryClient()}>
        {children}
      </QueryClientProvider>
    ),
  })
  result.current.mutate({ params: { path: { deuda_id: 7 } } })
  return { result, ir }
}

it('va a la URL que da el back, sin mandar cuerpo', async () => {
  let cuerpo: string | undefined
  server.use(
    http.post(urlPagar(7), async ({ request }) => {
      cuerpo = await request.text()
      return HttpResponse.json({ url: 'https://checkout.stripe.com/c/demo' })
    }),
  )
  const { ir } = pagar()
  await waitFor(() =>
    expect(ir).toHaveBeenCalledWith('https://checkout.stripe.com/c/demo'),
  )
  expect(cuerpo).toBe('')
})

it('si el back lo rechaza, no navega y deja su `detail`', async () => {
  server.use(
    http.post(urlPagar(7), () =>
      HttpResponse.json(
        { detail: 'Esta deuda ya está pagada.' },
        { status: 409 },
      ),
    ),
  )
  const { result, ir } = pagar()
  await waitFor(() => expect(result.current.isError).toBe(true))
  expect(result.current.error).toEqual({ detail: 'Esta deuda ya está pagada.' })
  expect(ir).not.toHaveBeenCalled()
})
