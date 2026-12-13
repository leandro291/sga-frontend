import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { HttpResponse, http } from 'msw'
import { expect, it } from 'vitest'
import { server } from '@/testing/server'
import { EstadoSalud } from './estado-salud'

const URL_SALUD = 'http://localhost:8000/api/v1/salud'

function montar() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  render(
    <QueryClientProvider client={client}>
      <EstadoSalud />
    </QueryClientProvider>,
  )
}

it('con la BD caída lee el cuerpo del 503', async () => {
  server.use(
    http.get(URL_SALUD, () =>
      HttpResponse.json({ api: 'ok', base_datos: 'error' }, { status: 503 }),
    ),
  )
  montar()
  expect(await screen.findByText('API: en línea')).toBeInTheDocument()
  expect(screen.getByText('Base de datos: sin conexión')).toBeInTheDocument()
})

it('un fallo de red no se confunde con la BD caída', async () => {
  server.use(http.get(URL_SALUD, () => HttpResponse.error()))
  montar()
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'No se pudo conectar con la API.',
  )
  expect(screen.queryByText('API: en línea')).not.toBeInTheDocument()
})
