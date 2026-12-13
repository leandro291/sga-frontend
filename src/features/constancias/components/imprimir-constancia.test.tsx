import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { HttpResponse, http } from 'msw'
import { afterEach, expect, it, vi } from 'vitest'
import { Avisos } from '@/components/aviso'
import { server } from '@/testing/server'
import { useConstancia } from '../api/use-constancia'
import { AvisoConstancia, ImprimirConstancia } from './imprimir-constancia'

const URL_CONSTANCIA = 'http://localhost:8000/api/v1/matricula/2027A/constancia'
const NOMBRE = 'Constancia_Matricula_2027A_52-1068204.pdf'

function Uso() {
  const constancia = useConstancia()
  return (
    <>
      <ImprimirConstancia
        constancia={constancia}
        periodo="2027A"
        numero="52-1068204"
      />
      <Avisos>
        <AvisoConstancia constancia={constancia} />
      </Avisos>
    </>
  )
}

function pintar() {
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <Uso />
    </QueryClientProvider>,
  )
}

afterEach(() => vi.restoreAllMocks())

it('constancia: abre el visor con el nombre y revoca la URL al cerrar', async () => {
  vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:x')
  const revocar = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
  server.use(
    http.get(
      URL_CONSTANCIA,
      () =>
        new HttpResponse(new Blob(['%PDF-1.7']), {
          headers: { 'Content-Type': 'application/pdf' },
        }),
    ),
  )
  pintar()
  const boton = screen.getByRole('button', { name: 'Imprimir constancia' })
  expect(boton).toHaveAttribute('aria-haspopup', 'dialog')
  fireEvent.click(boton)
  expect(await screen.findByRole('heading', { name: NOMBRE })).toBeVisible()
  fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }))
  expect(revocar).toHaveBeenCalledWith('blob:x')
})

it('constancia: con un 404 muestra el aviso y el botón sigue disponible', async () => {
  server.use(
    http.get(URL_CONSTANCIA, () =>
      HttpResponse.json({ detail: 'Sin matrícula.' }, { status: 404 }),
    ),
  )
  pintar()
  const boton = screen.getByRole('button', { name: 'Imprimir constancia' })
  fireEvent.click(boton)
  expect(
    await screen.findByText(
      'No se pudo abrir la constancia. Inténtalo de nuevo.',
    ),
  ).toBeInTheDocument()
  expect(boton).toHaveAttribute('aria-disabled', 'false')
  expect(boton).toHaveTextContent('Imprimir constancia')
})

it('constancia: si se desmonta con la petición en vuelo, revoca la URL', async () => {
  vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:z')
  const revocar = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
  let soltar = () => {}
  const compuerta = new Promise<void>((r) => (soltar = r))
  server.use(
    http.get(URL_CONSTANCIA, async () => {
      await compuerta
      return new HttpResponse(new Blob(['%PDF-1.7']))
    }),
  )
  const { unmount } = pintar()
  const boton = screen.getByRole('button', { name: 'Imprimir constancia' })
  fireEvent.click(boton)
  await waitFor(() => expect(boton).toHaveAttribute('aria-busy', 'true'))
  unmount()
  soltar()
  await waitFor(() => expect(revocar).toHaveBeenCalledWith('blob:z'))
})
