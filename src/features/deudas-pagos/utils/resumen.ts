import { fechaCorta } from '@/utils/fecha'
import { PAGO_MATRICULA, PAGOS, PENDIENTE } from './ejemplo'

/** «S/ 120.00». */
export const soles = (monto: number) => `S/ ${monto.toFixed(2)}`

const suma = (montos: number[]) => montos.reduce((a, m) => a + m, 0)

/**
 * Lo que muestra la ventana a partir del ejemplo fijo y de `deuda_pendiente` (la
 * única verdad del back): las filas de cada tabla y las tres cifras del resumen.
 */
export function resumen(deuda: boolean) {
  const pendientes = deuda ? [PENDIENTE] : []
  const pagos = deuda ? PAGOS : [PAGO_MATRICULA, ...PAGOS]
  const total = suma(pendientes.map((d) => d.monto))
  return {
    pendientes,
    pagos,
    total: soles(total),
    hayDeuda: total > 0,
    proximoVencimiento: pendientes[0] ? fechaCorta(pendientes[0].vence) : '—',
    pagado2026: soles(
      suma(pagos.filter((p) => p.fecha.startsWith('2026')).map((p) => p.monto)),
    ),
  }
}
