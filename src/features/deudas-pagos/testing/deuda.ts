import type { components } from '@/lib/api/schema'

export type Deuda = components['schemas']['DeudaEstudiante']

export const URL_DEUDA = 'http://localhost:8000/api/v1/estudiante/deuda'
export const urlPagar = (id: number) =>
  `http://localhost:8000/api/v1/estudiante/deudas/${id}/pagar`

const pago = (
  fecha: string,
  concepto: string,
  periodo: string | null,
  recibo: string,
  monto_centimos: number,
) => ({ fecha, concepto, periodo, recibo, monto_centimos })

const MATRICULA = 'Derecho de matrícula'

/** Alejandra como la deja el seed: debe la matrícula 2027A y tiene 6 pagos. */
export const DEUDA: Deuda = {
  deuda_pendiente: true,
  pendientes: [
    {
      id: 7,
      concepto: MATRICULA,
      periodo: '2027A',
      emitida_el: '2026-12-02',
      vence_el: '2027-03-26',
      dias_para_vencer: 113,
      monto_centimos: 12000,
      codigo_pago: '2415210318-27A-0001',
    },
  ],
  pagos: [
    pago('2026-09-14', 'Constancia de notas', '2026A', 'R-0045-118930', 1000),
    pago('2026-08-12', MATRICULA, '2026B', 'R-0045-118204', 12000),
    pago('2026-03-20', 'Carné universitario', null, 'R-0045-104477', 1500),
    pago('2026-03-18', MATRICULA, '2026A', 'R-0045-104120', 12000),
    pago('2025-08-14', MATRICULA, '2025B', 'R-0045-091532', 12000),
    pago('2025-03-17', MATRICULA, '2025A', 'R-0045-083318', 12000),
  ],
}

/** La misma, después de pagar. */
export const SIN_DEUDA: Deuda = {
  deuda_pendiente: false,
  pendientes: [],
  pagos: [
    pago('2026-12-03', MATRICULA, '2027A', 'R-0045-200001', 12000),
    ...DEUDA.pagos,
  ],
}
