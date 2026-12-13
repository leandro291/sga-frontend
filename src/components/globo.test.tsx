import { act, fireEvent, render, screen } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { Globo } from './globo'

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

const pasan = (ms: number) => act(() => vi.advanceTimersByTime(ms))

it('aparece como status con su mensaje', () => {
  render(<Globo mensaje="Pago realizado con éxito" />)
  expect(screen.getByRole('status')).toHaveTextContent(
    'Pago realizado con éxito',
  )
})

it('monta la región status vacía antes de que entre el texto', () => {
  const html = renderToString(<Globo mensaje="Listo" />)
  expect(html).toMatch(/<div role="status"[^>]*><\/div>/)
})

it('con el dedo encima el reloj sigue corriendo', () => {
  render(<Globo mensaje="Listo" />)
  fireEvent.pointerEnter(screen.getByRole('status'), { pointerType: 'touch' })
  pasan(8100)
  expect(screen.queryByRole('status')).not.toBeInTheDocument()
})

it('se cierra con el botón', () => {
  render(<Globo mensaje="Listo" />)
  fireEvent.click(screen.getByRole('button', { name: 'Cerrar aviso' }))
  expect(screen.queryByRole('status')).not.toBeInTheDocument()
})

it('se cierra solo a los 8 s', () => {
  render(<Globo mensaje="Listo" />)
  pasan(7900)
  expect(screen.getByRole('status')).toBeInTheDocument()
  pasan(200)
  expect(screen.queryByRole('status')).not.toBeInTheDocument()
})

it('con el mouse encima no se cierra y al salir cuenta de nuevo', () => {
  render(<Globo mensaje="Listo" />)
  fireEvent.pointerEnter(screen.getByRole('status'), { pointerType: 'mouse' })
  pasan(20_000)
  expect(screen.getByRole('status')).toBeInTheDocument()
  fireEvent.pointerLeave(screen.getByRole('status'), { pointerType: 'mouse' })
  pasan(7900)
  expect(screen.getByRole('status')).toBeInTheDocument()
  pasan(200)
  expect(screen.queryByRole('status')).not.toBeInTheDocument()
})

it('con el foco dentro no se cierra', () => {
  render(<Globo mensaje="Listo" />)
  const boton = screen.getByRole('button', { name: 'Cerrar aviso' })
  fireEvent.focus(boton)
  pasan(20_000)
  expect(screen.getByRole('status')).toBeInTheDocument()
  fireEvent.blur(boton)
  pasan(8100)
  expect(screen.queryByRole('status')).not.toBeInTheDocument()
})

it('al volver a renderizar no reinicia el reloj ni reaparece', () => {
  const { rerender } = render(<Globo mensaje="Listo" />)
  pasan(5000)
  rerender(<Globo mensaje="Listo" />)
  pasan(3100)
  expect(screen.queryByRole('status')).not.toBeInTheDocument()
  rerender(<Globo mensaje="Listo" />)
  expect(screen.queryByRole('status')).not.toBeInTheDocument()
})
