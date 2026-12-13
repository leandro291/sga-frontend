import { expect, it } from 'vitest'
import { resumen } from './resumen'

it('con deuda: S/ 120.00, vence el 26 mar 2027 y S/ 265.00 pagados', () => {
  const r = resumen(true)
  expect(r).toMatchObject({
    total: 'S/ 120.00',
    hayDeuda: true,
    proximoVencimiento: '26 mar 2027',
    pagado2026: 'S/ 265.00',
  })
  expect(r.pendientes).toHaveLength(1)
  expect(r.pagos).toHaveLength(6)
})

it('sin deuda: S/ 0.00, «—», S/ 385.00 y el pago de 2027A arriba', () => {
  const r = resumen(false)
  expect(r).toMatchObject({
    total: 'S/ 0.00',
    hayDeuda: false,
    proximoVencimiento: '—',
    pagado2026: 'S/ 385.00',
  })
  expect(r.pendientes).toEqual([])
  expect(r.pagos).toHaveLength(7)
  expect(r.pagos[0]).toMatchObject({
    periodo: '2027A',
    recibo: 'R-0045-131207',
  })
})
