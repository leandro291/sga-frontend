import { render, screen, within } from '@testing-library/react'
import { expect, it } from 'vitest'
import { PortadaIngreso } from './portada-ingreso'

it('muestra el título, los comunicados, la mesa de ayuda y el formulario que recibe', () => {
  render(
    <PortadaIngreso>
      <form aria-label="Ingresar" />
    </PortadaIngreso>,
  )
  expect(
    screen.getByRole('heading', {
      level: 1,
      name: 'Sistema de Gestión Académica',
    }),
  ).toBeInTheDocument()
  expect(screen.getByRole('banner')).toHaveTextContent(
    'Periodo académico 2026B',
  )
  expect(
    screen.getByRole('heading', { name: 'Comunicados' }),
  ).toBeInTheDocument()
  expect(
    screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent),
  ).toEqual(['Matrícula 2027A', 'Comedor universitario', 'Fin de clases 2026B'])
  expect(
    screen.getByText(
      'Mesa de ayuda del SGA: de lunes a viernes, de 08:00 a 17:00.',
    ),
  ).toBeInTheDocument()
  expect(
    within(screen.getByRole('main')).getByRole('form', { name: 'Ingresar' }),
  ).toBeInTheDocument()
})
