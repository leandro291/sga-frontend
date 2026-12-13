import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import { HttpResponse, http } from 'msw'
import { afterEach, expect, it, vi } from 'vitest'
import { server } from '@/testing/server'
import { DEUDA, urlPagar } from '../testing/deuda'
import { TablaPendientes } from './tabla-pendientes'

vi.mock('@clerk/react', () => ({ useAuth: () => ({ userId: 'user_1' }) }))

afterEach(() => vi.unstubAllGlobals())

// Se abre como en la pantalla: desde la fila, para comprobar a dónde vuelve el foco.
function abrir(dias = 113) {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <TablaPendientes
        pendientes={[{ ...DEUDA.pendientes[0], dias_para_vencer: dias }]}
      />
    </QueryClientProvider>,
  )
  const tabla = screen.getByRole('region', {
    name: 'Tabla de deudas pendientes',
  })
  const boton = within(tabla).getByRole('button', {
    name: 'Ver código de pago',
  })
  boton.focus()
  fireEvent.click(boton)
  return { boton, dialogo: screen.getByRole('dialog') }
}

it('muestra monto, vencimiento y código', () => {
  const { dialogo } = abrir()
  expect(dialogo).toHaveAccessibleName('Derecho de matrícula · 2027A')
  const d = within(dialogo)
  expect(d.getByText('S/ 120.00')).toBeInTheDocument()
  expect(d.getByText('26 mar 2027')).toBeInTheDocument()
  expect(d.getByText('Faltan 113 días')).not.toHaveClass('text-peligro')
  expect(d.getByText('2415210318-27A-0001')).toBeInTheDocument()
})

it.each([
  [8, 'Faltan 8 días', false],
  [7, 'Faltan 7 días', true],
  [1, 'Falta 1 día', true],
  [0, 'Vence hoy', true],
  [-1, 'Vencida hace 1 día', true],
])('con %s días dice «%s» (en rojo: %s)', (dias, texto, rojo) => {
  const chip = within(abrir(dias).dialogo).getByText(texto)
  expect(chip.classList.contains('text-peligro')).toBe(rojo)
})

it('«Copiar código» copia y lo dice', async () => {
  const writeText = vi.fn().mockResolvedValue(undefined)
  vi.stubGlobal('navigator', { clipboard: { writeText } })
  const d = within(abrir().dialogo)
  fireEvent.click(d.getByRole('button', { name: 'Copiar código' }))
  expect(
    await d.findByRole('button', { name: 'Código copiado' }),
  ).toBeInTheDocument()
  expect(writeText).toHaveBeenCalledWith('2415210318-27A-0001')
  expect(d.getByRole('status')).toHaveTextContent('Código copiado')
})

it('si no se puede copiar, avisa', async () => {
  vi.stubGlobal('navigator', {
    clipboard: { writeText: () => Promise.reject(new Error()) },
  })
  const d = within(abrir().dialogo)
  fireEvent.click(d.getByRole('button', { name: 'Copiar código' }))
  expect(
    await d.findByText('No se pudo copiar. Selecciona el código y cópialo.'),
  ).toBeInTheDocument()
})

it('cierra con su botón y el foco vuelve a quien la abrió', () => {
  const { boton, dialogo } = abrir()
  fireEvent.click(
    within(dialogo).getByRole('button', { name: 'Cerrar orden de pago' }),
  )
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(boton).toHaveFocus()
})

it('«Pagar» queda ocupado mientras pide la URL y no la pide dos veces', async () => {
  let pedidos = 0
  server.use(
    http.post(urlPagar(7), () => {
      pedidos++
      return new Promise<never>(() => {})
    }),
  )
  const d = within(abrir().dialogo)
  fireEvent.click(d.getByRole('button', { name: 'Pagar S/ 120.00' }))
  const ocupado = await d.findByRole('button', { name: 'Abriendo el pago…' })
  expect(ocupado).toHaveAttribute('aria-disabled', 'true')
  fireEvent.click(ocupado)
  await waitFor(() => expect(pedidos).toBe(1))
  await act(() => new Promise((listo) => setTimeout(listo, 20)))
  expect(pedidos).toBe(1)
})

it('varios clics en el mismo instante piden la URL una sola vez', async () => {
  let pedidos = 0
  server.use(
    http.post(urlPagar(7), () => {
      pedidos++
      return new Promise<never>(() => {})
    }),
  )
  const boton = within(abrir().dialogo).getByRole('button', {
    name: 'Pagar S/ 120.00',
  })
  fireEvent.click(boton)
  fireEvent.click(boton)
  fireEvent.click(boton)
  await act(() => new Promise((listo) => setTimeout(listo, 50)))
  expect(pedidos).toBe(1)
})

it('tras un error se puede volver a pagar; tras volver con «Atrás» también', async () => {
  let pedidos = 0
  server.use(
    http.post(urlPagar(7), () => {
      pedidos++
      return pedidos === 1
        ? HttpResponse.json({ detail: 'Falló.' }, { status: 502 })
        : new Promise<never>(() => {})
    }),
  )
  const d = within(abrir().dialogo)
  const pagar = () =>
    fireEvent.click(d.getByRole('button', { name: 'Pagar S/ 120.00' }))
  pagar()
  await d.findByRole('alert')
  pagar()
  await d.findByRole('button', { name: 'Abriendo el pago…' })
  expect(pedidos).toBe(2)

  // jsdom no trae PageTransitionEvent: basta un evento con `persisted`.
  act(() => {
    window.dispatchEvent(
      Object.assign(new Event('pageshow'), { persisted: true }),
    )
  })
  await d.findByRole('button', { name: 'Pagar S/ 120.00' })
  pagar()
  await waitFor(() => expect(pedidos).toBe(3))
})

it('el fondo cierra solo si el pulsar y el soltar empezaron ahí', () => {
  const { dialogo } = abrir()
  // Arrastre desde dentro (p. ej. al seleccionar el código) que acaba en el fondo.
  fireEvent.pointerDown(within(dialogo).getByText('2415210318-27A-0001'))
  fireEvent.click(dialogo)
  expect(screen.getByRole('dialog')).toBeInTheDocument()
  // Pulsar en el fondo y soltar ahí.
  fireEvent.pointerDown(dialogo)
  fireEvent.click(dialogo)
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})

it.each([
  [409, 'Tu pago se está confirmando.'],
  [502, 'No se pudo conectar con Stripe. Inténtalo de nuevo.'],
  [503, 'Los pagos en línea no están configurados.'],
])('un %s muestra su `detail` y deja reintentar', async (status, detail) => {
  server.use(
    http.post(urlPagar(7), () => HttpResponse.json({ detail }, { status })),
  )
  const d = within(abrir().dialogo)
  fireEvent.click(d.getByRole('button', { name: 'Pagar S/ 120.00' }))
  expect(await d.findByRole('alert')).toHaveTextContent(detail)
  expect(
    d.getByRole('button', { name: 'Pagar S/ 120.00' }),
  ).not.toHaveAttribute('aria-disabled')
})

it('sin respuesta del back, avisa igual', async () => {
  server.use(http.post(urlPagar(7), () => HttpResponse.error()))
  const d = within(abrir().dialogo)
  fireEvent.click(d.getByRole('button', { name: 'Pagar S/ 120.00' }))
  expect(await d.findByRole('alert')).toHaveTextContent(
    'No se pudo iniciar el pago. Inténtalo de nuevo.',
  )
})
