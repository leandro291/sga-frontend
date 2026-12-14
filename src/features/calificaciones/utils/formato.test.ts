import { expect, it } from 'vitest'
import { pendiente, vencida } from '../testing/calificaciones'
import { chipSinNota, textoNota } from './formato'

it('el chip sin nota: Pendiente aviso; vencida, «cuenta 0» en peligro', () => {
  expect(chipSinNota(pendiente(4, '2026-12-18'))).toStrictEqual({
    tono: 'aviso',
    texto: 'Pendiente · 18 dic',
  })
  expect(chipSinNota(vencida(3, null, '2026-11-27'))).toStrictEqual({
    tono: 'peligro',
    texto: 'Sin nota · cuenta 0',
  })
})

// Fija el formato actual: el entero lleva 2 dígitos; el decimal sale tal cual, con coma.
it('textoNota: enteros a 2 dígitos y decimales con coma, sin relleno', () => {
  expect(textoNota(9)).toBe('09')
  expect(textoNota(14)).toBe('14')
  expect(textoNota(9.5)).toBe('9,5')
  expect(textoNota(12.25)).toBe('12,25')
})
