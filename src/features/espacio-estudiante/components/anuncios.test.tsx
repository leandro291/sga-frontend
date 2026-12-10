import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { Anuncios } from '@/components/anuncios'
import { ANUNCIOS } from '../utils/contenido'

beforeEach(() => vi.useFakeTimers())
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

it('anuncios: gira a los 6 s y vuelve a la primera', () => {
  render(<Anuncios diapositivas={ANUNCIOS} />)
  expect(screen.getByRole('group')).toHaveAccessibleName(/^Nuevo control/)
  act(() => vi.advanceTimersByTime(6000))
  expect(screen.getByRole('group')).toHaveAccessibleName(/^Matrícula 2027A/)
  act(() => vi.advanceTimersByTime(6000))
  expect(screen.getByRole('group')).toHaveAccessibleName(/^Cierre del semestre/)
  act(() => vi.advanceTimersByTime(6000))
  expect(screen.getByRole('group')).toHaveAccessibleName(/^Nuevo control/)
})

it('anuncios: pausar detiene el giro y cambia el nombre del botón', () => {
  render(<Anuncios diapositivas={ANUNCIOS} />)
  fireEvent.click(screen.getByRole('button', { name: 'Pausar anuncios' }))
  expect(
    screen.getByRole('button', { name: 'Reanudar anuncios' }),
  ).toBeInTheDocument()
  act(() => vi.advanceTimersByTime(20000))
  expect(screen.getByRole('group')).toHaveAccessibleName(/^Nuevo control/)
})

it('anuncios: anterior, siguiente y los puntos; el actual lleva aria-current', () => {
  render(<Anuncios diapositivas={ANUNCIOS} />)
  fireEvent.click(screen.getByRole('button', { name: 'Anuncio anterior' }))
  expect(screen.getByRole('group')).toHaveAccessibleName(/^Cierre del semestre/)
  fireEvent.click(screen.getByRole('button', { name: 'Anuncio siguiente' }))
  expect(screen.getByRole('group')).toHaveAccessibleName(/^Nuevo control/)
  fireEvent.click(screen.getByRole('button', { name: 'Ir al anuncio 2' }))
  expect(screen.getByRole('group')).toHaveAccessibleName(/^Matrícula 2027A/)
  expect(
    screen.getByRole('button', { name: 'Ir al anuncio 2' }),
  ).toHaveAttribute('aria-current', 'true')
  expect(
    screen.getByRole('button', { name: 'Ir al anuncio 1' }),
  ).not.toHaveAttribute('aria-current')
})

it('anuncios: con prefers-reduced-motion arranca en pausa', () => {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.includes('reduce'),
  }))
  render(<Anuncios diapositivas={ANUNCIOS} />)
  expect(
    screen.getByRole('button', { name: 'Reanudar anuncios' }),
  ).toBeInTheDocument()
  act(() => vi.advanceTimersByTime(20000))
  expect(screen.getByRole('group')).toHaveAccessibleName(/^Nuevo control/)
})
