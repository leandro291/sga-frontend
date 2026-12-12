/** «11:20:03.123456» → «11:20». */
export const hhmm = (hora: string) => hora.slice(0, 5)

// «2026-11-30» en la hora del navegador (el formato sueco es el ISO).
const iso = (d: Date) => d.toLocaleDateString('sv')

/**
 * La semana de la `fecha` y `hora` del servidor: `ahora` (hora local, como la lee
 * `HorarioSemanal`), `hoy` (1 = lunes), `lunes` y `ultimo` día con sus fechas ISO.
 * `conDomingo` alarga la semana hasta el domingo; si no, termina el sábado.
 */
export function semanaDe(fecha: string, hora: string, conDomingo: boolean) {
  // Sin zona: se arma como hora local.
  const ahora = new Date(`${fecha}T${hhmm(hora)}`)
  const hoy = ahora.getDay() || 7
  const delLunes = (dias: number) =>
    new Date(
      ahora.getFullYear(),
      ahora.getMonth(),
      ahora.getDate() - hoy + 1 + dias,
    )
  const lunes = delLunes(0)
  return {
    ahora,
    hoy,
    lunes,
    desde: iso(lunes),
    hasta: iso(delLunes(conDomingo ? 6 : 5)),
  }
}

/** ¿El bloque (`dia` y `inicio`/`fin` en `HH:MM[:SS]`) está en curso a esa `hora` de ese `hoy`? */
export const enCurso = (
  b: { dia: number; inicio: string; fin: string },
  hoy: number,
  hora: string,
) => b.dia === hoy && hhmm(b.inicio) <= hhmm(hora) && hhmm(hora) < hhmm(b.fin)
