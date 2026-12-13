import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { AccesosDirectos } from './accesos-directos'

it('fijos: los 4 accesos abren en otra pestaña con rel seguro', () => {
  render(<AccesosDirectos />)
  const enlaces = screen.getAllByRole('link')
  expect(enlaces).toHaveLength(4)
  for (const e of enlaces) {
    expect(e).toHaveAttribute('target', '_blank')
    expect(e).toHaveAttribute('rel', 'noopener noreferrer')
    expect(e).toHaveAccessibleName(/\(se abre en otra pestaña\)$/)
    expect(e.getAttribute('href')).toMatch(/^https:\/\/example\.com\//)
  }
  expect(
    screen.getByRole('link', { name: /^Aula virtual/ }),
  ).toBeInTheDocument()
})
