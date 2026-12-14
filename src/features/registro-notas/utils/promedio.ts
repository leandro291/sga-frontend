import type { cambiosDe, Registro } from './notas'

type Cambios = ReturnType<typeof cambiosDe>

/**
 * PROM FINAL provisional de un alumno: la regla de `notas_de_detalles` y `_promedio` de
 * `sga-backend/app/modules/evaluacion/service.py` (reglas 10 y 11 de `SYSTEM-DESIGN.md`). Si
 * cambia allí, cambia aquí; los casos de `promedio.test.ts` son espejo de
 * `tests/modules/evaluacion/test_service.py`.
 *
 * `notas` es código → nota o `null`. Se divide entre el peso de todas las evaluaciones: lo que
 * falta vale 0. Aritmética entera en centésimas (nada de decimales de coma flotante: un 10,5
 * exacto debe subir a 11) y mitad hacia arriba. `null` si nada cuenta.
 */
export function promedioDe(
  registro: Registro,
  notas: Record<string, number | null>,
) {
  let suma = 0
  let pesos = 0
  let cuentaAlguna = false
  for (const unidad of registro.unidades) {
    const { numero, vencida, publicada } = unidad
    for (const e of registro.evaluaciones) {
      if (e.unidad !== numero) continue
      pesos += e.peso
      const nota = notas[e.codigo]
      if (nota == null && !vencida && !publicada) continue
      cuentaAlguna = true
      // Una unidad vencida sin publicar queda en blanco aunque tenga sus notas.
      if (nota != null && (!vencida || publicada))
        suma += e.peso * Math.round(nota * 100)
    }
  }
  if (!cuentaAlguna) return null
  // Mitad hacia arriba: floor(suma / (pesos·100) + 1/2) sin salir de los enteros.
  return Math.floor((2 * suma + pesos * 100) / (2 * pesos * 100))
}

/** `detalle_id` → PROM FINAL provisional, solo de alumnos con celdas cambiadas y ninguna inválida. */
export function promediosPrevios(registro: Registro, cambios: Cambios) {
  const previos = new Map<number, number | null>()
  for (const a of registro.alumnos) {
    if (cambios.invalidos.has(a.detalle_id)) continue
    const propias = cambios.celdas.filter((c) => c.detalle_id === a.detalle_id)
    if (!propias.length) continue
    const notas = { ...a.notas }
    for (const c of propias) notas[c.codigo] = c.nota
    previos.set(a.detalle_id, promedioDe(registro, notas))
  }
  return previos
}
