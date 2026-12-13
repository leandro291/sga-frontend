import { expect, it } from 'vitest'
import { pendiente, publicada } from '../testing/calificaciones'
import { chipUnidad, textoNota } from './formato'

it('el chip de la unidad lleva su tono: Publicada éxito, Pendiente aviso, Sin publicar peligro', () => {
  expect(chipUnidad(publicada(1, 13, '2026-10-02'))).toStrictEqual({
    tono: 'exito',
    texto: 'Publicada · 02 oct',
  })
  expect(chipUnidad(pendiente(4, '2026-12-18'))).toStrictEqual({
    tono: 'aviso',
    texto: 'Pendiente · 18 dic',
  })
  expect(chipUnidad({ ...pendiente(3), estado: 'sin_publicar' })).toStrictEqual(
    { tono: 'peligro', texto: 'Sin publicar · cuenta 0' },
  )
})

// Fija el formato actual: el entero lleva 2 dígitos; el decimal sale tal cual, con coma.
it('textoNota: enteros a 2 dígitos y decimales con coma, sin relleno', () => {
  expect(textoNota(9)).toBe('09')
  expect(textoNota(14)).toBe('14')
  expect(textoNota(9.5)).toBe('9,5')
  expect(textoNota(12.25)).toBe('12,25')
})
