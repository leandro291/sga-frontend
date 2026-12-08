import { fireEvent, render, screen } from '@testing-library/react'
import { beforeAll, expect, it, vi } from 'vitest'
import { VisorPDF } from './visor-pdf'

// jsdom no trae showModal ni close.
beforeAll(() => {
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
