import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { MATRICULA } from '../testing/matricula'
import { AvisoCongelada } from './aviso-congelada'

const CONGELADA = {
  ...MATRICULA,
  periodo: '2026B',
  estado: 'completado',
  habilita_desde: '2026-12-19',
} as const

it('con habilita_desde avisa el periodo en curso y la fecha', () => {
  render(<AvisoCongelada matricula={CONGELADA} />)
  expect(
    screen.getByText(
      'Tu matrícula 2026B está en curso. Podrás matricularte en el siguiente periodo desde el sábado 19 de diciembre, cuando se cierren las actas.',
    ),
  ).toBeInTheDocument()
})

it('sin habilita_desde no pinta nada', () => {
  const { container } = render(<AvisoCongelada matricula={MATRICULA} />)
  expect(container).toBeEmptyDOMElement()
})
