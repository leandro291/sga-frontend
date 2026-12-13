import { act, fireEvent, render, screen } from '@testing-library/react'
import { beforeAll, expect, it, vi } from 'vitest'
import { VisorPDF } from './visor-pdf'

// jsdom no trae showModal, close ni matchMedia.
let escritorio = true
const avisos = new Set<() => void>()
beforeAll(() => {
  window.matchMedia = (consulta) =>
    ({
      matches: escritorio,
      media: consulta,
      addEventListener: (_: string, aviso: () => void) => avisos.add(aviso),
      removeEventListener: (_: string, aviso: () => void) =>
        avisos.delete(aviso),
    }) as unknown as MediaQueryList
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute('open', '')
  }
  HTMLDialogElement.prototype.close = function () {
    if (!this.open) return
    this.removeAttribute('open')
    this.dispatchEvent(new Event('close'))
  }
})

const NOMBRE = 'Constancia_Matricula_2027A_2415210318.pdf'

it('muestra el PDF, lo descarga y «Cerrar» llama a alCerrar', () => {
  const alCerrar = vi.fn()
  render(
    <VisorPDF nombre={NOMBRE} url="/ejemplo.pdf" abierto alCerrar={alCerrar} />,
  )
  expect(screen.getByTitle(NOMBRE).tagName).toBe('IFRAME')
  expect(screen.getByRole('link', { name: 'Descargar PDF' })).toHaveAttribute(
    'download',
    NOMBRE,
  )

  fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }))
  expect(alCerrar).toHaveBeenCalledOnce()
})

it('no monta el iframe cerrado ni en el celular', () => {
  const props = { nombre: NOMBRE, url: '/ejemplo.pdf', alCerrar: () => {} }
  const { rerender } = render(<VisorPDF {...props} abierto={false} />)
  expect(screen.queryByTitle(NOMBRE)).toBeNull()

  escritorio = false
  rerender(<VisorPDF {...props} abierto />)
  expect(screen.queryByTitle(NOMBRE)).toBeNull()
  escritorio = true
})

it('abierto, sigue al ancho de la ventana al redimensionar', () => {
  const cambiarA = (ancho: boolean) =>
    act(() => {
      escritorio = ancho
      for (const aviso of avisos) aviso()
    })
  cambiarA(false)
  render(
    <VisorPDF nombre={NOMBRE} url="/ejemplo.pdf" abierto alCerrar={() => {}} />,
  )
  expect(screen.queryByTitle(NOMBRE)).toBeNull()

  cambiarA(true)
  expect(screen.getByTitle(NOMBRE).tagName).toBe('IFRAME')

  cambiarA(false)
  expect(screen.queryByTitle(NOMBRE)).toBeNull()
  escritorio = true
})
