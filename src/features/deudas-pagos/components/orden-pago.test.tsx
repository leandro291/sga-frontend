import { fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { DEUDA } from '../testing/deuda'
import { TablaPendientes } from './tabla-pendientes'

afterEach(() => vi.unstubAllGlobals())

// Se abre como en la pantalla: desde la fila, para comprobar a dónde vuelve el foco.
function abrir(dias = 113) {
  render(
    <TablaPendientes
      pendientes={[{ ...DEUDA.pendientes[0], dias_para_vencer: dias }]}
    />,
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
