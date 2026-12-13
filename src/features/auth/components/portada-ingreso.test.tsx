import { render, screen, within } from '@testing-library/react'
import { expect, it } from 'vitest'
import { PortadaIngreso } from './portada-ingreso'

it('muestra la marca, el título, el formulario que recibe y la mesa de ayuda, con el fondo oculto a lectores', () => {
  const { container } = render(
    <PortadaIngreso>
      <form aria-label="Ingresar" />
    </PortadaIngreso>,
  )
  const principal = screen.getByRole('main')
  expect(principal).toHaveTextContent('SGA')
  expect(
    screen.getByRole('heading', {
      level: 1,
      name: 'Sistema de Gestión Académica',
    }),
  ).toBeInTheDocument()
  expect(
    within(principal).getByRole('form', { name: 'Ingresar' }),
  ).toBeInTheDocument()
  expect(screen.getByRole('contentinfo')).toHaveTextContent(
    'Mesa de ayuda del SGA: de lunes a viernes, de 08:00 a 17:00.',
  )
  for (const dibujo of Array.from(container.querySelectorAll('svg'))) {
    expect(dibujo).toHaveAttribute('aria-hidden', 'true')
  }
})
