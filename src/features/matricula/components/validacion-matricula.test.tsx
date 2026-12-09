import { render, screen, within } from '@testing-library/react'
import { expect, it } from 'vitest'
import { MATRICULA } from '../testing/matricula'
import { ValidacionMatricula } from './validacion-matricula'

function montar(matricula = MATRICULA) {
  render(
    <ValidacionMatricula matricula={matricula} paneles={{ current: [] }} />,
  )
  // Escritorio y celular están en el DOM: se prueba el de escritorio.
  return within(screen.getByRole('region', { name: 'Validación' }))
}

it('Alejandra, con deuda: «1 pendiente» y Deudas «S/ 120.00 pendiente»', () => {
  const panel = montar()
  expect(panel.getByText('1 pendiente')).toBeInTheDocument()
  expect(panel.getByText('S/ 120.00 pendiente')).toBeInTheDocument()
  expect(panel.getByText('Créditos')).toHaveTextContent('Créditos: cumple')
  expect(panel.getByText('16 de 22')).toBeInTheDocument()
  expect(panel.getByText('Deudas')).toHaveTextContent('Deudas: no cumple')
})

it('sin deuda: «Todo en orden»', () => {
  const panel = montar({ ...MATRICULA, deuda_pendiente: false })
  expect(panel.getByText('Todo en orden')).toBeInTheDocument()
  expect(panel.getByText('Pagado')).toBeInTheDocument()
})

it('completada: solo el texto del bloqueo', () => {
  const panel = montar({ ...MATRICULA, estado: 'completado' })
  expect(
    panel.getByText('Ya te matriculaste: tu matrícula no se puede cambiar.'),
  ).toBeInTheDocument()
  expect(panel.queryByRole('list')).not.toBeInTheDocument()
})

it('celular: el plazo, lo que falla y una línea con lo que cumple', () => {
  montar()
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
