import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen } from '@testing-library/react'
import { HttpResponse, http } from 'msw'
import { expect, it, vi } from 'vitest'
import { server } from '@/testing/server'
import { useGuardarBorrador } from '../api/use-matricula'
import { MATRICULA, URL_MATRICULA } from '../testing/matricula'
import { EstadoGuardado } from './estado-guardado'

vi.mock('@clerk/react', () => ({ useAuth: () => ({ userId: 'user_1' }) }))

function Arnes() {
  const guardar = useGuardarBorrador()
  return (
    <>
      <EstadoGuardado guardar={guardar} />
      <button
        type="button"
        onClick={() => guardar.mutate({ body: { secciones: [] } })}
      >
        Guardar
      </button>
    </>
  )
}

function montar() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  render(
    <QueryClientProvider client={client}>
      <Arnes />
    </QueryClientProvider>,
  )
  const aviso = document.querySelector('[aria-live=polite]') as HTMLElement
  return aviso
}

it('la región es polite y está vacía antes del primer cambio', () => {
  const aviso = montar()
  expect(aviso).toBeEmptyDOMElement()
})

it('«Guardando…» y luego «Cambios guardados»', async () => {
  let soltar = () => {}
  const espera = new Promise<void>((r) => {
    soltar = r
  })
  server.use(
    http.put(URL_MATRICULA, async () => {
      await espera
      return HttpResponse.json(MATRICULA)
    }),
  )
  const aviso = montar()
  fireEvent.click(screen.getByRole('button', { name: 'Guardar' }))
  await expect.poll(() => aviso.textContent).toBe('Guardando…')
  soltar()
  await expect.poll(() => aviso.textContent).toBe('✓ Cambios guardados')
  expect(aviso.firstElementChild).toHaveAttribute('aria-hidden', 'true')
})

it('un 409 dice «No se pudo guardar»', async () => {
  server.use(
    http.put(URL_MATRICULA, () =>
      HttpResponse.json(
        { detail: 'Esa sección ya no tiene cupo.' },
        { status: 409 },
      ),
    ),
    http.get(URL_MATRICULA, () => HttpResponse.json(MATRICULA)),
  )
  const aviso = montar()
  fireEvent.click(screen.getByRole('button', { name: 'Guardar' }))
  await expect.poll(() => aviso.textContent).toBe('No se pudo guardar')
})
