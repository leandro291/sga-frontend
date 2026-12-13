import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'
import { HttpResponse, http } from 'msw'
import type { ReactNode } from 'react'
import { afterEach, expect, it, vi } from 'vitest'
import { server } from '@/testing/server'
import { urlPagar } from '../testing/deuda'
import { usePagar } from './use-pagar'

vi.mock('@clerk/react', () => ({ useAuth: () => ({ userId: 'user_1' }) }))

afterEach(() => vi.unstubAllGlobals())

function pagar(cliente = new QueryClient()) {
  // jsdom no navega: se sustituye la navegación.
  const ir = vi.fn()
  vi.stubGlobal('location', { assign: ir })
  const { result } = renderHook(() => usePagar(), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={cliente}>{children}</QueryClientProvider>
    ),
  })
  result.current.mutate(7)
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
  expect(result.current.error).toMatchObject({
    message: 'Esta deuda ya está pagada.',
    cause: 409,
  })
  expect(ir).not.toHaveBeenCalled()
})

it.each([
  [409, true],
  [502, false],
])('con un %s %s relee la deuda', async (status, relee) => {
  server.use(
    http.post(urlPagar(7), () =>
      HttpResponse.json({ detail: 'No.' }, { status }),
    ),
  )
  const cliente = new QueryClient()
  cliente.setQueryData(['deuda', 'user_1'], {})
  const { result } = pagar(cliente)
  await waitFor(() => expect(result.current.isError).toBe(true))
  expect(cliente.getQueryState(['deuda', 'user_1'])?.isInvalidated).toBe(relee)
})
