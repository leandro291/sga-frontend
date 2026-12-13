import { onlineManager } from '@tanstack/react-query'
import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { HttpResponse, http } from 'msw'
import { useRef } from 'react'
import { expect, it, vi } from 'vitest'
import { server } from '@/testing/server'
import { useMatricula } from '../api/use-matricula'
import { MATRICULA, URL_MATRICULA } from '../testing/matricula'
import { montarConRouter } from '../testing/montar'
import { ValidacionMatricula } from './validacion-matricula'

vi.mock('@clerk/react', () => ({ useAuth: () => ({ userId: 'user_1' }) }))

const leer = (respuesta: () => Response) =>
  server.use(http.get(URL_MATRICULA, respuesta))

// Hace lo que la página: el panel recibe lo que `useMatricula` tiene en la caché.
function Pagina() {
  const { data } = useMatricula()
  const paneles = useRef<(HTMLElement | null)[]>([])
  return data && <ValidacionMatricula matricula={data} paneles={paneles} />
}

async function montar() {
  leer(() => HttpResponse.json(MATRICULA))
  await montarConRouter(<Pagina />)
  // Escritorio y celular: se pulsa el de escritorio.
  const panel = within(
    await screen.findByRole('region', { name: 'Validación' }),
  )
  await waitFor(() =>
    expect(panel.getByRole('button', { name: 'Verificar pago' })).toBeVisible(),
  )
  return panel
}

it('sigue en deuda: muestra el texto de espera y deja el botón', async () => {
  const panel = await montar()
  fireEvent.click(panel.getByRole('button', { name: 'Verificar pago' }))
  expect(
    await panel.findByText('Todavía no vemos tu pago. Puede tardar 24 horas.'),
  ).toBeInTheDocument()
  expect(panel.getByRole('button', { name: 'Verificar pago' })).toBeVisible()
})

it('mientras relee: botón ocupado y desactivado; el resultado lo anuncia la región de estado', async () => {
  const panel = await montar()
  let responder = () => {}
  const espera = new Promise<void>((resolve) => {
    responder = resolve
  })
  server.use(
    http.get(URL_MATRICULA, async () => {
      await espera
      return HttpResponse.json(MATRICULA)
    }),
  )
  const boton = panel.getByRole('button', { name: 'Verificar pago' })
  // La región ya está en la página antes del resultado: así se anuncia el cambio.
  const estado = panel.getByRole('status')
  fireEvent.click(boton)
  await waitFor(() => expect(boton).toHaveAttribute('aria-busy', 'true'))
  expect(boton).toHaveAttribute('aria-disabled', 'true')
  expect(estado).toBeEmptyDOMElement()
  responder()
  await waitFor(() =>
    expect(estado).toHaveTextContent(
      'Todavía no vemos tu pago. Puede tardar 24 horas.',
    ),
  )
  expect(boton).toHaveAttribute('aria-busy', 'false')
  expect(boton).toHaveAttribute('aria-disabled', 'false')
})

it('ya pagó: el panel pasa a «Pagado» y dice «Pago verificado.»', async () => {
  const panel = await montar()
  leer(() => HttpResponse.json({ ...MATRICULA, deuda_pendiente: false }))
  fireEvent.click(panel.getByRole('button', { name: 'Verificar pago' }))
  expect(await panel.findByText('Pago verificado.')).toBeInTheDocument()
  expect(panel.getByText('Pagado')).toBeInTheDocument()
  expect(
    panel.queryByRole('button', { name: 'Verificar pago' }),
  ).not.toBeInTheDocument()
})

it('ya pagó: el foco del botón que desaparece pasa a un panel, no al body', async () => {
  const panel = await montar()
  leer(() => HttpResponse.json({ ...MATRICULA, deuda_pendiente: false }))
  const boton = panel.getByRole('button', { name: 'Verificar pago' })
  boton.focus()
  fireEvent.click(boton)
  await panel.findByText('Pago verificado.')
  expect(document.body).not.toHaveFocus()
  expect(document.activeElement?.tagName).toBe('SECTION')
})

it('error al releer: avisa y deja el panel con los datos', async () => {
  const panel = await montar()
  leer(() => HttpResponse.json({}, { status: 500 }))
  fireEvent.click(panel.getByRole('button', { name: 'Verificar pago' }))
  expect(
    await panel.findByText('No se pudo verificar. Inténtalo de nuevo.'),
  ).toBeInTheDocument()
  expect(panel.getByText('S/ 120.00 pendiente')).toBeInTheDocument()
})

it('sin conexión no dice que el pago no aparece: no pudo consultarlo', async () => {
  const panel = await montar()
  onlineManager.setOnline(false)
  try {
    fireEvent.click(panel.getByRole('button', { name: 'Verificar pago' }))
    expect(
      await panel.findByText('No se pudo verificar. Inténtalo de nuevo.'),
    ).toBeInTheDocument()
  } finally {
    onlineManager.setOnline(true)
  }
})
