import { render } from '@testing-library/react'
import { expect, it } from 'vitest'
import { LogoSga } from './logo-sga'

it('«SGA UNAC» como texto y el símbolo oculto a lectores, en color o sobre marino', () => {
  const claro = render(<LogoSga />).container
  const marino = render(<LogoSga sobreMarino />).container

  for (const logo of [claro, marino]) {
    expect(logo).toHaveTextContent('SGA UNAC')
    expect(logo.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  }
  expect(claro.querySelector('svg')).toHaveClass('fill-[#0064ae]')
  expect(marino.querySelector('svg')).toHaveClass('fill-fondo')
})
