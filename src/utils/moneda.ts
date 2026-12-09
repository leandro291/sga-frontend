/** Derecho de matrícula en soles: valor fijo hasta que los montos vivan en la base (fase 10). */
export const DERECHO_MATRICULA = 120

/** «S/ 120.00». */
export const soles = (monto: number) => `S/ ${monto.toFixed(2)}`
