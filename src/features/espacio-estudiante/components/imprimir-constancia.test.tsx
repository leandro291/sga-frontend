import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen } from '@testing-library/react'
import { HttpResponse, http } from 'msw'
import { afterEach, expect, it, vi } from 'vitest'
import { server } from '@/testing/server'
import { ImprimirConstancia } from './imprimir-constancia'

const URL_CONSTANCIA = 'http://localhost:8000/api/v1/estudiante/constancia'
const NOMBRE = 'Constancia_Matricula_2026B_52-1041877.pdf'

function pintar() {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <ImprimirConstancia periodo="2026B" numero="52-1041877" />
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
