import { screen, within } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { MATRICULA } from '../testing/matricula'
import { montarConRouter } from '../testing/montar'
import { ValidacionMatricula } from './validacion-matricula'

vi.mock('@clerk/react', () => ({ useAuth: () => ({ userId: 'user_1' }) }))

async function montar(matricula = MATRICULA) {
  await montarConRouter(
    <ValidacionMatricula matricula={matricula} paneles={{ current: [] }} />,
  )
  // Escritorio y celular están en el DOM: se prueba el de escritorio.
  return within(screen.getByRole('region', { name: 'Validación' }))
}

it('Alejandra, con deuda: «1 pendiente» y Deudas «S/ 120.00 pendiente»', async () => {
  const panel = await montar()
  expect(panel.getByText('1 pendiente')).toBeInTheDocument()
  expect(panel.getByText('S/ 120.00 pendiente')).toHaveClass(
    'text-15',
    'text-peligro',
  )
  expect(panel.getByText('Créditos')).toHaveTextContent('Créditos: cumple')
  expect(panel.getByText('16 de 22')).toBeInTheDocument()
  expect(panel.getByText('Deudas')).toHaveTextContent('Deudas: no cumple')
})

it('sin deuda: «Todo en orden»', async () => {
  const panel = await montar({ ...MATRICULA, deuda_pendiente: false })
  expect(panel.getByText('Todo en orden')).toBeInTheDocument()
  expect(panel.getByText('Pagado')).toBeInTheDocument()
})

it('completada: solo el texto del bloqueo', async () => {
  const panel = await montar({ ...MATRICULA, estado: 'completado' })
  expect(
    panel.getByText('Ya te matriculaste: tu matrícula no se puede cambiar.'),
  ).toBeInTheDocument()
  expect(panel.queryByRole('list')).not.toBeInTheDocument()
})

it('celular: el plazo, lo que falla y una línea con lo que cumple', async () => {
  await montar()
  const movil = within(
    screen.getByRole('region', { name: 'Validación de la matrícula' }),
  )
  expect(
    movil.getByText('Plazo: 15 al 26 de marzo de 2027'),
  ).toBeInTheDocument()
  expect(movil.getByText('Deudas')).toBeInTheDocument()
  expect(
    movil.getByText(
      'Requisitos, máximo de créditos, horario sin cruces y cupos: cumple',
    ),
  ).toBeInTheDocument()
})

it('con deuda: enlace a /deudas y «Verificar pago» (escritorio y celular)', async () => {
  const panel = await montar()
  expect(
    panel.getByRole('link', { name: 'Ver deudas y pagos' }),
  ).toHaveAttribute('href', '/deudas')
  expect(panel.getByRole('button', { name: 'Verificar pago' })).toBeVisible()
  const movil = within(
    screen.getByRole('region', { name: 'Validación de la matrícula' }),
  )
  expect(
    movil.getByRole('link', { name: 'Ver deudas y pagos' }),
  ).toHaveAttribute('href', '/deudas')
  expect(movil.getByRole('button', { name: 'Verificar pago' })).toBeVisible()
})

it('sin deuda: ni enlace ni «Verificar pago»', async () => {
  await montar({ ...MATRICULA, deuda_pendiente: false })
  expect(screen.queryByRole('link')).not.toBeInTheDocument()
  expect(
    screen.queryByRole('button', { name: 'Verificar pago' }),
  ).not.toBeInTheDocument()
})
