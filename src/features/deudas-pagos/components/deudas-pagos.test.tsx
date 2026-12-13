import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { HttpResponse, http } from 'msw'
import { expect, it, vi } from 'vitest'
import { server } from '@/testing/server'
import { DEUDA, SIN_DEUDA, URL_DEUDA } from '../testing/deuda'
import { DeudasPagos } from './deudas-pagos'

vi.mock('@clerk/react', () => ({ useAuth: () => ({ userId: 'user_1' }) }))

const deuda = (valor: boolean) =>
  http.get(URL_DEUDA, () => HttpResponse.json(valor ? DEUDA : SIN_DEUDA))

function montar() {
  const cliente = new QueryClient()
  render(
    <QueryClientProvider client={cliente}>
      <DeudasPagos />
    </QueryClientProvider>,
  )
  return cliente
}

// Escritorio y celular están en el DOM: se prueba el de escritorio (las tablas).
const resumen = () => screen.findByRole('region', { name: 'Resumen' })

it('con deuda: resumen, la fila pendiente y los 6 pagos', async () => {
  server.use(deuda(true))
  montar()
  const r = within(await resumen())
  expect(r.getByText('Total pendiente')).toBeInTheDocument()
  expect(r.getByText('S/ 120.00')).toHaveClass('text-peligro')
  expect(r.getByText('26 mar 2027')).toBeInTheDocument()
  expect(r.getByText('S/ 265.00')).toBeInTheDocument()

  const pend = within(
    screen.getByRole('region', { name: 'Tabla de deudas pendientes' }),
  )
  expect(pend.getAllByRole('columnheader')).toHaveLength(6)
  for (const th of pend.getAllByRole('columnheader'))
    expect(th).toHaveAttribute('scope', 'col')
  expect(pend.getByRole('cell', { name: 'Derecho de matrícula' })).toBeVisible()
  expect(pend.getByRole('cell', { name: '02 dic 2026' })).toBeVisible()
  expect(pend.getByRole('cell', { name: '26 mar 2027' })).toBeVisible()
  expect(pend.getByRole('cell', { name: 'S/ 120.00' })).toBeVisible()
  expect(
    screen.queryByText('No tienes deudas pendientes.'),
  ).not.toBeInTheDocument()
  expect(
    pend.getByRole('button', { name: 'Ver código de pago' }),
  ).toBeInTheDocument()

  const pagos = within(
    screen.getByRole('region', { name: 'Tabla de pagos realizados' }),
  )
  expect(pagos.getAllByRole('row')).toHaveLength(7) // cabecera + 6
  expect(pagos.getByRole('cell', { name: '14 set 2026' })).toBeVisible()
})

it('sin deuda: «No tienes deudas pendientes.», S/ 0.00 en verde y el pago de 2027A arriba', async () => {
  server.use(deuda(false))
  montar()
  const r = within(await resumen())
  expect(r.getByText('S/ 0.00')).toHaveClass('text-exito')
  expect(r.getByText('—')).toBeInTheDocument()
  expect(r.getByText('S/ 385.00')).toBeInTheDocument()
  expect(screen.getByText('No tienes deudas pendientes.')).toBeInTheDocument()
  expect(
    screen.queryByRole('region', { name: 'Tabla de deudas pendientes' }),
  ).not.toBeInTheDocument()

  const filas = within(
    screen.getByRole('region', { name: 'Tabla de pagos realizados' }),
  ).getAllByRole('row')
  expect(filas).toHaveLength(8)
  expect(filas[1]).toHaveTextContent('03 dic 2026')
  expect(filas[1]).toHaveTextContent('R-0045-200001')
})

it('las filas salen de la respuesta; un periodo nulo se muestra «—»', async () => {
  server.use(
    http.get(URL_DEUDA, () =>
      HttpResponse.json({
        ...DEUDA,
        pendientes: [
          {
            ...DEUDA.pendientes[0],
            concepto: 'Multa de biblioteca',
            periodo: null,
            monto_centimos: 750,
          },
        ],
      }),
    ),
  )
  montar()
  const r = within(await resumen())
  expect(r.getByText('S/ 7.50')).toBeInTheDocument()
  const pend = within(
    screen.getByRole('region', { name: 'Tabla de deudas pendientes' }),
  )
  expect(
    pend.getByRole('cell', { name: 'Multa de biblioteca' }),
  ).toBeInTheDocument()
  expect(pend.getByRole('cell', { name: '—' })).toBeInTheDocument()
  expect(screen.getByText('Carné universitario · —')).toBeInTheDocument()
})

it('celular: tarjeta por deuda y lista de pagos', async () => {
  server.use(deuda(true))
  montar()
  await resumen()
  expect(screen.getByText('2027A · emitida 02 dic 2026')).toBeInTheDocument()
  expect(screen.getByText('Vence 26 mar 2027')).toBeInTheDocument()
  expect(screen.getByText('14 set 2026 · R-0045-118930')).toBeInTheDocument()
})

it('cada bloque es una región con nombre', async () => {
  server.use(deuda(true))
  montar()
  await resumen()
  for (const nombre of ['Deudas pendientes', 'Pagos realizados'])
    expect(screen.getByRole('region', { name: nombre })).toBeInTheDocument()
})

it('mientras carga dice «Cargando…»', () => {
  server.use(http.get(URL_DEUDA, () => new Promise(() => {})))
  montar()
  expect(screen.getByRole('status')).toHaveTextContent('Cargando…')
})

it('si falla, avisa y «Reintentar» vuelve a pedir la deuda', async () => {
  server.use(http.get(URL_DEUDA, () => HttpResponse.json({}, { status: 500 })))
  montar()
  expect(
    await screen.findByText('No se pudieron cargar tus deudas y pagos.'),
  ).toBeInTheDocument()
  server.use(deuda(false))
  fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }))
  expect(await resumen()).toBeInTheDocument()
})

it('si falla una relectura, conserva las tablas en pantalla', async () => {
  server.use(deuda(true))
  const cliente = montar()
  await resumen()
  server.use(http.get(URL_DEUDA, () => HttpResponse.json({}, { status: 500 })))
  await cliente.refetchQueries()
  await vi.waitFor(() =>
    expect(cliente.getQueryState(['deuda', 'user_1'])?.status).toBe('error'),
  )
  // React Query avisa a la pantalla en la vuelta siguiente del reloj.
  await act(() => new Promise((listo) => setTimeout(listo, 20)))
  expect(screen.getByRole('region', { name: 'Resumen' })).toBeInTheDocument()
  expect(
    screen.queryByText('No se pudieron cargar tus deudas y pagos.'),
  ).not.toBeInTheDocument()
})
