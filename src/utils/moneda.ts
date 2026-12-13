/**
 * Derecho de matrícula en soles, fijo para la matrícula y la alerta de la barra:
 * coincide con el seed. Los montos de «Deudas y pagos» llegan del back en céntimos.
 */
export const DERECHO_MATRICULA = 120

/** «S/ 120.00». */
export const soles = (monto: number) => `S/ ${monto.toFixed(2)}`
