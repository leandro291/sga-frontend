import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { HttpResponse, http } from 'msw'
import { afterEach, expect, it, vi } from 'vitest'
import { server } from '@/testing/server'
import { AccionesReconocimiento } from './acciones-reconocimiento'

const URL_RECONOCIMIENTO =
  'http://localhost:8000/api/v1/estudiante/merito/2026A/reconocimiento'
const NOMBRE = 'Reconocimiento_2026A.pdf'

const pdf = () =>
  http.get(
    URL_RECONOCIMIENTO,
    () =>
      new HttpResponse(new Blob(['%PDF-1.7']), {
        headers: { 'Content-Type': 'application/pdf' },
      }),
  )

function pintar() {
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <AccionesReconocimiento periodo="2026A" />
    </QueryClientProvider>,
  )
}

afterEach(() => vi.restoreAllMocks())

it('imprimir: abre el visor con el nombre y revoca la URL al cerrar', async () => {
  vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:x')
  const revocar = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
  server.use(pdf())
  pintar()
  const boton = screen.getByRole('button', { name: 'Imprimir' })
  expect(boton).toHaveAttribute('aria-haspopup', 'dialog')
  fireEvent.click(boton)
  expect(await screen.findByRole('heading', { name: NOMBRE })).toBeVisible()
  fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }))
  expect(revocar).toHaveBeenCalledWith('blob:x')
})

it('descargar: baja el archivo con su nombre, revoca la URL y avisa', async () => {
  vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:y')
  const revocar = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
  const clic = vi
    .spyOn(HTMLAnchorElement.prototype, 'click')
    .mockImplementation(function (this: HTMLAnchorElement) {
      expect(this.download).toBe(NOMBRE)
      expect(this.href).toBe('blob:y')
    })
  server.use(pdf())
  pintar()
  fireEvent.click(screen.getByRole('button', { name: 'Descargar PDF' }))
  expect(await screen.findByRole('status')).toHaveTextContent(
    `Descarga iniciada: ${NOMBRE}`,
  )
  expect(clic).toHaveBeenCalledOnce()
  expect(revocar).toHaveBeenCalledWith('blob:y')
})

it('mientras pide el PDF marca aria-busy y, si se desmonta, revoca la URL', async () => {
  vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:z')
  const revocar = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
  let soltar = () => {}
  const compuerta = new Promise<void>((r) => (soltar = r))
  server.use(
    http.get(URL_RECONOCIMIENTO, async () => {
      await compuerta
      return new HttpResponse(new Blob(['%PDF-1.7']))
    }),
  )
  const { unmount } = pintar()
  const boton = screen.getByRole('button', { name: 'Imprimir' })
  fireEvent.click(boton)
  await waitFor(() => expect(boton).toHaveAttribute('aria-busy', 'true'))
  unmount()
  soltar()
  await waitFor(() => expect(revocar).toHaveBeenCalledWith('blob:z'))
})

it('si falla lo que se hace con el PDF, el error sale por consola y no queda sin manejar', async () => {
  vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:w')
  vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
  const error = new Error('clic roto')
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {
    throw error
  })
  const consola = vi.spyOn(console, 'error').mockImplementation(() => {})
  server.use(pdf())
  pintar()
  fireEvent.click(screen.getByRole('button', { name: 'Descargar PDF' }))
  await waitFor(() => expect(consola).toHaveBeenCalledWith(error))
})

it('con un 404 avisa y los botones siguen disponibles', async () => {
  server.use(
    http.get(URL_RECONOCIMIENTO, () =>
      HttpResponse.json({ detail: 'Fuera del podio.' }, { status: 404 }),
    ),
  )
  pintar()
  const boton = screen.getByRole('button', { name: 'Descargar PDF' })
  fireEvent.click(boton)
  expect(
    await screen.findByText(
      'No se pudo descargar el reconocimiento. Inténtalo de nuevo.',
    ),
  ).toBeInTheDocument()
  expect(boton).toHaveAttribute('aria-disabled', 'false')
  expect(screen.getByRole('status')).toBeEmptyDOMElement()
})

it('en celular «Imprimir» no se ve y «Descargar PDF» ocupa todo el ancho', () => {
  pintar()
  expect(screen.getByRole('button', { name: 'Imprimir' })).toHaveClass(
    'max-lg:hidden',
  )
  expect(screen.getByRole('button', { name: 'Descargar PDF' })).toHaveClass(
    'max-lg:w-full',
    'max-lg:min-h-12',
    'min-h-11',
  )
})
