import { fireEvent, render, screen, within } from '@testing-library/react'
import { useState } from 'react'
import { expect, it, vi } from 'vitest'
import { PERIODOS, PODIO } from '../testing/merito'
import { OrdenMerito } from './orden-merito'

function Pantalla({
  periodos = PERIODOS,
  inicial = PODIO.periodo,
  acciones,
}: {
  periodos?: typeof PERIODOS
  inicial?: string
  acciones?: (p: (typeof PERIODOS)[number]) => string
}) {
  const [codigo, setCodigo] = useState(inicial)
  return (
    <OrdenMerito
      periodos={periodos}
      elegido={periodos.find((p) => p.periodo === codigo)}
      alElegir={setCodigo}
      acciones={acciones}
    />
  )
}

const boton = (periodo: string) =>
  screen.getByRole('button', { name: new RegExp(`^${periodo}`) })

it('podio: tarjeta de resumen con puesto, total, promedio y ciclo', () => {
  render(<Pantalla />)
  expect(
    screen.getByRole('heading', { name: 'Reconocimiento · 2026A' }),
  ).toBeInTheDocument()
  const datos = screen.getByRole('region', { name: 'Reconocimiento · 2026A' })
  for (const texto of ['2.º', '44', '14.40', '04'])
    expect(datos).toHaveTextContent(texto)
  expect(datos).not.toHaveTextContent('Empate')
  expect(screen.queryByRole('status')).not.toBeInTheDocument()
  expect(screen.queryByRole('table')).not.toBeInTheDocument()
})

it('podio con empate lo avisa', () => {
  render(<Pantalla inicial="2025A" />)
  expect(screen.getByText(/Empate: otro estudiante/)).toBeInTheDocument()
})

it('fuera del podio: estado vacío con su texto', () => {
  render(<Pantalla inicial="2025B" />)
  expect(
    screen.getByRole('heading', { name: 'Orden de mérito · 2025B' }),
  ).toBeInTheDocument()
  const vacio = screen.getByRole('status')
  expect(vacio).toHaveTextContent('No se encontró información')
  expect(vacio).toHaveTextContent(
    'No figuras entre los tres primeros puestos de 2025B.',
  )
})

it('en curso: dice que se publica al cierre del periodo', () => {
  render(<Pantalla inicial="2026B" />)
  expect(screen.getByRole('status')).toHaveTextContent(
    'El orden de mérito de 2026B se publica al cierre del periodo.',
  )
  expect(boton('2026B')).toHaveTextContent('Ciclo 05 · En curso')
})

it('sin periodos: estado vacío y sin selector', () => {
  render(<Pantalla periodos={[]} inicial="" />)
  expect(screen.getByRole('status')).toHaveTextContent(
    'Aún no tienes periodos registrados.',
  )
  expect(screen.queryByRole('button')).not.toBeInTheDocument()
})

it('los botones del año dicen su ciclo y su puesto, y solo el elegido está pulsado', () => {
  render(<Pantalla />)
  expect(boton('2026A')).toHaveTextContent('Ciclo 04 · Promedio 14.40')
  expect(boton('2026A')).toHaveAttribute('aria-pressed', 'true')
  expect(boton('2026B')).toHaveAttribute('aria-pressed', 'false')
  fireEvent.click(boton('2026B'))
  expect(boton('2026B')).toHaveAttribute('aria-pressed', 'true')
  expect(boton('2026A')).toHaveAttribute('aria-pressed', 'false')
})

it('la medalla solo sale en el podio y no en el celular', () => {
  render(<Pantalla />)
  fireEvent.click(screen.getByRole('button', { name: 'Año anterior' }))
  // 2025: 2025B (puesto 19) sin medalla y 2025A (3.º) con medalla solo en escritorio.
  expect(boton('2025B')).toHaveTextContent('Puesto 19 de 44')
  expect(within(boton('2025B')).queryByText('19.º')).not.toBeInTheDocument()
  const medalla = within(boton('2025A')).getByText('3.º')
  expect(medalla.parentElement).toHaveClass('max-lg:hidden')
})

it('las flechas cambian de año y se apagan en los extremos', () => {
  render(<Pantalla />)
  const anterior = screen.getByRole('button', { name: 'Año anterior' })
  const siguiente = screen.getByRole('button', { name: 'Año siguiente' })
  expect(screen.getByText('2026')).toBeInTheDocument()
  expect(siguiente).toBeDisabled()
  fireEvent.click(anterior)
  expect(screen.getByText('2025')).toBeInTheDocument()
  // Abre el primer periodo del año: 2025B, fuera del podio.
  expect(boton('2025B')).toHaveAttribute('aria-pressed', 'true')
  fireEvent.click(anterior)
  expect(screen.getByText('2024')).toBeInTheDocument()
  expect(anterior).toBeDisabled()
  fireEvent.click(siguiente)
  expect(screen.getByText('2025')).toBeInTheDocument()
})

it('acciones se llama una sola vez y solo en el podio, en la cabecera y bajo el panel', () => {
  const acciones = vi.fn(() => 'Imprimir')
  render(<Pantalla acciones={acciones} />)
  expect(acciones).toHaveBeenCalledTimes(1)
  expect(acciones).toHaveBeenCalledWith(PODIO)
  expect(screen.getAllByText('Imprimir')).toHaveLength(2)

  acciones.mockClear()
  fireEvent.click(boton('2026B'))
  expect(acciones).not.toHaveBeenCalled()
  expect(screen.queryByText('Imprimir')).not.toBeInTheDocument()
})
