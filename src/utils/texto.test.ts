import { expect, it } from 'vitest'
import { normalizar } from './texto'

it('quita tildes y mayúsculas', () => {
  expect(normalizar('Huamán Ñañez, ÁNGEL')).toBe('huaman nanez, angel')
})
