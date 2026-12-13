import { render } from '@testing-library/react'
import { expect, it } from 'vitest'
import { IconoTono } from './icono-tono'

it('el tono pone color y trazo, y el tamaño sale de className', () => {
  const { container, rerender } = render(
    <IconoTono tono="exito" className="size-7" />,
  )
  const circulo = container.firstElementChild
  expect(circulo).toHaveClass('bg-exito-suave', 'text-exito', 'size-7')
  expect(container.querySelector('path')).toHaveAttribute(
    'd',
    'M5 12.5l4.5 4.5L19 7.5',
  )
  rerender(<IconoTono tono="peligro" className="size-7" />)
  expect(container.firstElementChild).toHaveClass(
    'bg-peligro-suave',
    'text-peligro',
  )
})
