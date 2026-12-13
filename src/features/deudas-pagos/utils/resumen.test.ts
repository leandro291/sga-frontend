import { expect, it } from 'vitest'
import { DEUDA, SIN_DEUDA } from '../testing/deuda'
import { resumen } from './resumen'

it('con deuda: total, vencimiento y pagado en el año salen de la respuesta', () => {
  expect(resumen(DEUDA)).toEqual({
    total: 'S/ 120.00',
    hayDeuda: true,
    proximoVencimiento: '26 mar 2027',
    anio: '2026',
    pagado: 'S/ 265.00',
  })
})

it('sin deuda: S/ 0.00, «—» y el pago nuevo suma', () => {
  expect(resumen(SIN_DEUDA)).toMatchObject({
    total: 'S/ 0.00',
    hayDeuda: false,
    proximoVencimiento: '—',
    pagado: 'S/ 385.00',
  })
})

it('el año es el del último pago', () => {
  const pagos = DEUDA.pagos.slice(4) // solo 2025
  expect(resumen({ ...DEUDA, pagos })).toMatchObject({
    anio: '2025',
    pagado: 'S/ 240.00',
  })
})
