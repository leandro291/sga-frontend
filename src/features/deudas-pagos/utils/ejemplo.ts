// Datos de ejemplo fijos de la ventana «Deudas y pagos» (SYSTEM-DESIGN §1: el back solo guarda
// si hay deuda, sin monto; la fase 10 los lleva a la base). Fechas «AAAA-MM-DD»; montos en soles.

import { DERECHO_MATRICULA } from '@/utils/moneda'

export type Pendiente = {
  concepto: string
  periodo: string
  emision: string
  vence: string
  monto: number
}

export type Pago = {
  fecha: string
  concepto: string
  periodo: string
  recibo: string
  monto: number
}

/** Lo que debe quien tiene deuda: el derecho de matrícula de 2027A. */
export const PENDIENTE: Pendiente = {
  concepto: 'Derecho de matrícula',
  periodo: '2027A',
  emision: '2026-12-02',
  vence: '2027-03-26',
  monto: DERECHO_MATRICULA,
}

/** Quien no debe el derecho de 2027A, lo pagó: este pago se suma arriba de los demás. */
export const PAGO_MATRICULA: Pago = {
  fecha: '2026-12-03',
  concepto: 'Derecho de matrícula',
  periodo: '2027A',
  recibo: 'R-0045-131207',
  monto: DERECHO_MATRICULA,
}

/** Del más reciente al más antiguo. */
export const PAGOS: Pago[] = [
  {
    fecha: '2026-09-14',
    concepto: 'Constancia de notas',
    periodo: '2026A',
    recibo: 'R-0045-118930',
    monto: 10,
  },
  {
    fecha: '2026-08-12',
    concepto: 'Derecho de matrícula',
    periodo: '2026B',
    recibo: 'R-0045-118204',
    monto: 120,
  },
  {
    fecha: '2026-03-20',
    concepto: 'Carné universitario',
    periodo: '2026',
    recibo: 'R-0045-104477',
    monto: 15,
  },
  {
    fecha: '2026-03-18',
    concepto: 'Derecho de matrícula',
    periodo: '2026A',
    recibo: 'R-0045-104120',
    monto: 120,
  },
  {
    fecha: '2025-08-14',
    concepto: 'Derecho de matrícula',
    periodo: '2025B',
    recibo: 'R-0045-091532',
    monto: 120,
  },
  {
    fecha: '2025-03-17',
    concepto: 'Derecho de matrícula',
    periodo: '2025A',
    recibo: 'R-0045-083318',
    monto: 120,
  },
]
