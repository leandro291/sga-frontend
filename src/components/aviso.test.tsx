import { fireEvent, render, screen, within } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { Aviso, Avisos } from './aviso'

it('el aviso de error es alert y «Cerrar aviso» llama a alCerrar', () => {
  const alCerrar = vi.fn()
  render(
    <Avisos>
      <Aviso
        tono="peligro"
        titulo="No se pudo completar la matrícula"
        alCerrar={alCerrar}
      />
    </Avisos>,
  )
  expect(screen.getByRole('alert')).toHaveTextContent(
    'No se pudo completar la matrícula',
  )
  fireEvent.click(screen.getByRole('button', { name: 'Cerrar aviso' }))
  expect(alCerrar).toHaveBeenCalledOnce()
})

it('el de éxito va en la región viva y sin aviso la región sigue', () => {
  const { rerender } = render(
    <Avisos>
      <Aviso tono="exito" titulo="Matrícula completada" alCerrar={vi.fn()} />
    </Avisos>,
  )
  const region = screen.getByRole('region', { name: 'Avisos' })
  expect(region).toHaveAttribute('aria-live', 'polite')
  expect(within(region).getByText('Matrícula completada')).toBeInTheDocument()
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()

  rerender(<Avisos />)
  expect(screen.getByRole('region', { name: 'Avisos' })).toBeEmptyDOMElement()
})
