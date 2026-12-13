import { render } from '@testing-library/react'
import { expect, it } from 'vitest'
import { LogoSga } from './logo-sga'

it('un solo SVG del kit, oculto a lectores, con el nombre aparte y sus colores', () => {
  const claro = render(<LogoSga />).container
  const marino = render(<LogoSga sobreMarino />).container

  for (const logo of [claro, marino]) {
    const svg = logo.querySelector('svg')
    expect(svg).toHaveAttribute('aria-hidden', 'true')
    expect(svg).toHaveAttribute('viewBox', '0 0 699 256')
    expect(svg?.querySelectorAll('path')).toHaveLength(3)
    expect(logo.querySelector('.sr-only')).toHaveTextContent(/^SGA$/)
  }
  // muralla, patio y SGA: sin clase propia heredan la del SVG
  const colores = (logo: HTMLElement) =>
    Array.from(logo.querySelectorAll('path'), (p) => p.getAttribute('class'))
  expect(claro.querySelector('svg')).toHaveClass('fill-[#0064ae]')
  expect(colores(claro)).toEqual([null, 'fill-[#ffca00]', null])
  expect(marino.querySelector('svg')).toHaveClass('fill-fondo')
  expect(colores(marino)).toEqual([null, 'fill-[#ffca00]', null])
})
