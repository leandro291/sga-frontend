import type { components } from '@/lib/api/schema'
import { fechaCorta } from '@/utils/fecha'
import { soles } from '@/utils/moneda'

const suma = (filas: { monto_centimos: number }[]) =>
  filas.reduce((a, f) => a + f.monto_centimos, 0)

/**
 * Las cifras del resumen, a partir de la respuesta del back: llega con las deudas
 * por vencimiento y los pagos del más reciente al más antiguo. «El año» es el del
 * último pago (sin pagos, el de hoy).
 */
export function resumen({
  pendientes,
  pagos,
}: components['schemas']['DeudaEstudiante']) {
  const total = suma(pendientes)
  const anio = pagos[0]?.fecha.slice(0, 4) ?? String(new Date().getFullYear())
  return {
    total: soles(total / 100),
    hayDeuda: total > 0,
    proximoVencimiento: pendientes[0]
      ? fechaCorta(pendientes[0].vence_el)
      : '—',
    anio,
    pagado: soles(suma(pagos.filter((p) => p.fecha.startsWith(anio))) / 100),
  }
}
