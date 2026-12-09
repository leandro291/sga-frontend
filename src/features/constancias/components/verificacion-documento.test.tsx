import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen } from '@testing-library/react'
import { HttpResponse, http } from 'msw'
import { expect, it } from 'vitest'
import { server } from '@/testing/server'
import { VerificacionDocumento } from './verificacion-documento'

const URL_VERIFICAR = 'http://localhost:8000/api/v1/verificar/abc123'

function pintar() {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <VerificacionDocumento codigo="abc123" />
    </QueryClientProvider>,
  )
}

it('verificación: cargando y luego válido, con la fecha en hora de Lima', async () => {
  // El back manda la hora con offset de Lima (-05:00): se muestra igual en cualquier zona.
  server.use(
    http.get(URL_VERIFICAR, () =>
      HttpResponse.json({
        titular: 'Alejandra Quispe Rojas',
        emitido_en: '2026-12-03T10:15:00-05:00',
      }),
    ),
  )
  pintar()
  expect(screen.getByRole('status')).toHaveTextContent('Cargando…')
  expect(screen.getByRole('status')).toHaveClass('text-16')
  expect(
    await screen.findByRole('heading', { level: 2, name: 'Documento válido' }),
  ).toBeInTheDocument()
  expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
  expect(screen.getByText('Alejandra Quispe Rojas')).toBeInTheDocument()
  expect(screen.getByText('Constancia de matrícula')).toBeInTheDocument()
  expect(screen.getByText('3 de diciembre de 2026, 10:15')).toBeInTheDocument()
  expect(screen.getByText('abc123')).toBeInTheDocument()
  expect(document.title).toBe('Verificación de documento · SGA')
  expect(document.querySelector('meta[name="robots"]')).toHaveAttribute(
    'content',
    'noindex',
  )
})

it('verificación: un 404 dice que no es válido y no ofrece reintento', async () => {
  server.use(
    http.get(URL_VERIFICAR, () =>
      HttpResponse.json({ detail: 'No existe.' }, { status: 404 }),
    ),
  )
  pintar()
  expect(
    await screen.findByRole('heading', {
      level: 2,
      name: 'Documento no válido',
    }),
  ).toBeInTheDocument()
  expect(
    screen.getByText(/No existe un documento con ese código/),
  ).toBeVisible()
  expect(screen.queryByRole('button', { name: 'Reintentar' })).toBeNull()
})

it('verificación: un 500 avisa y «Reintentar» vuelve a pedir', async () => {
  let pedidos = 0
  server.use(
    http.get(URL_VERIFICAR, () => {
      pedidos++
      return pedidos === 1
        ? HttpResponse.json({}, { status: 500 })
        : HttpResponse.json({
            titular: 'Alejandra Quispe Rojas',
            emitido_en: '2026-12-03T10:15:00-05:00',
          })
    }),
  )
  pintar()
  const alerta = await screen.findByRole('alert')
  expect(alerta).toHaveTextContent(
    'No se pudo verificar el documento. Inténtalo de nuevo.',
  )
  expect(alerta).toHaveClass('text-16')
  fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }))
  expect(
    await screen.findByRole('heading', { name: 'Documento válido' }),
  ).toBeInTheDocument()
  expect(pedidos).toBe(2)
})

it('verificación: un error de red avisa y «Reintentar» vuelve a pedir', async () => {
  let pedidos = 0
  server.use(
    http.get(URL_VERIFICAR, () => {
      pedidos++
      return pedidos === 1
        ? HttpResponse.error()
        : HttpResponse.json({
            titular: 'Alejandra Quispe Rojas',
            emitido_en: '2026-12-03T10:15:00-05:00',
          })
    }),
  )
  pintar()
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'No se pudo verificar el documento. Inténtalo de nuevo.',
  )
  fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }))
  expect(
    await screen.findByRole('heading', { name: 'Documento válido' }),
  ).toBeInTheDocument()
  expect(pedidos).toBe(2)
})
