import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen } from '@testing-library/react'
import { HttpResponse, http } from 'msw'
import { expect, it, vi } from 'vitest'
import { server } from '@/testing/server'
import { INICIO, URL_INICIO } from '../testing/inicio'
import { EspacioDocente } from './espacio-docente'

vi.mock('@clerk/react', () => ({ useAuth: () => ({ userId: 'user_d' }) }))

const pintar = () =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <EspacioDocente rutas={{}} />
    </QueryClientProvider>,
  )

it('portada del docente: el título, el día y los cuatro bloques', async () => {
  server.use(http.get(URL_INICIO, () => HttpResponse.json(INICIO)))
  pintar()
  expect(
    await screen.findByText('jueves 3 de diciembre · Periodo 2026B'),
  ).toBeInTheDocument()
  expect(
    screen.getByRole('heading', { level: 1, name: 'Espacio de trabajo' }),
  ).toBeInTheDocument()
  for (const bloque of [
    'Anuncios académicos',
    'Mis secciones',
    'Mis clases de hoy',
    'Calendario académico',
  ])
    expect(screen.getByRole('region', { name: bloque })).toBeInTheDocument()
  expect(screen.getByText('Ahora · termina a las 13:00')).toBeInTheDocument()
})

it('portada del docente: si falla, avisa y deja reintentar', async () => {
  server.use(http.get(URL_INICIO, () => HttpResponse.json({}, { status: 500 })))
  pintar()
  expect(
    await screen.findByText('No se pudo cargar tu espacio de trabajo.'),
  ).toBeInTheDocument()

  server.use(http.get(URL_INICIO, () => HttpResponse.json(INICIO)))
  fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }))
  expect(
    await screen.findByRole('region', { name: 'Mis secciones' }),
  ).toBeInTheDocument()
})
