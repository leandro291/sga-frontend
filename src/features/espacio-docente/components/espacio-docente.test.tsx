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

it('portada del docente: título, subtítulo con secciones y los bloques de cada ancho', async () => {
  server.use(http.get(URL_INICIO, () => HttpResponse.json(INICIO)))
  pintar()
  expect(
    await screen.findByText('jueves 3 de diciembre · Periodo 2026B'),
  ).toBeInTheDocument()
  expect(screen.getByText('· 3 secciones')).toHaveClass('max-lg:hidden')
  expect(
    screen.getByRole('heading', { level: 1, name: 'Espacio de trabajo' }),
  ).toBeInTheDocument()
  for (const bloque of [
    'Tu clase de ahora',
    'Anuncios académicos',
    'Mis secciones · 2026B',
    'Notas de la Unidad 4',
    'Mis clases de hoy',
    'Calendario académico',
  ])
    expect(screen.getByRole('region', { name: bloque })).toBeInTheDocument()
  expect(screen.getByText('Ahora · termina a las 13:00')).toBeInTheDocument()
})

it('portada del docente: el DOM va en el orden del celular y del escritorio', async () => {
  server.use(http.get(URL_INICIO, () => HttpResponse.json(INICIO)))
  pintar()
  await screen.findByRole('region', { name: 'Calendario académico' })
  const orden = screen
    .getAllByRole('region')
    .map((r) => r.getAttribute('aria-labelledby'))
    .filter((id) => id !== null)
  // Sin las tablas desplazables, que también son regiones.
  expect(orden.filter((id) => id.startsWith('w-'))).toEqual([
    'w-ahora',
    'w-anun',
    'w-sec',
    'w-notas',
    'w-hoy',
    'w-cal',
  ])
})

it('portada del docente: sin clase «ahora» no hay «Tu clase de ahora»', async () => {
  const clases = INICIO.clases.map((c) => ({
    ...c,
    estado: 'terminada' as const,
  }))
  server.use(
    http.get(URL_INICIO, () => HttpResponse.json({ ...INICIO, clases })),
  )
  pintar()
  await screen.findByRole('region', { name: 'Calendario académico' })
  expect(
    screen.queryByRole('region', { name: 'Tu clase de ahora' }),
  ).not.toBeInTheDocument()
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
    await screen.findByRole('region', { name: 'Mis secciones · 2026B' }),
  ).toBeInTheDocument()
})
