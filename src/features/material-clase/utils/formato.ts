// Textos de «Material de clase», como en el lienzo (que abrevia «sep», no «set»).

const MESES = 'ene feb mar abr may jun jul ago sep oct nov dic'.split(' ')

/** «5 sep», de una fecha `AAAA-MM-DD`. */
export function fechaCorta(iso: string) {
  const [, mes, dia] = iso.split('-').map(Number)
  return `${dia} ${MESES[mes - 1]}`
}

/** «31 ago – 5 sep»; dentro del mismo mes, «7 – 12 sep». */
export function rango(desde: string, hasta: string) {
  const inicio =
    desde.slice(0, 7) === hasta.slice(0, 7)
      ? String(Number(desde.slice(8)))
      : fechaCorta(desde)
  return `${inicio} – ${fechaCorta(hasta)}`
}

/** El día en Lima de una fecha con hora: «1 sep». */
export const fechaPublicado = (instante: string) =>
  fechaCorta(
    new Date(instante).toLocaleDateString('en-CA', {
      timeZone: 'America/Lima',
    }),
  )

/** «2.4 MB»; lo más chico se muestra como «0.1 MB», no «0.0 MB». */
export const megas = (bytes: number) =>
  `${Math.max(bytes / 1_048_576, 0.1).toFixed(1)} MB`

export const cuantos = (n: number) =>
  n === 1 ? '1 material' : `${n} materiales`

/** Sin mayúsculas, tildes ni espacios de más, para buscar y comparar títulos. */
export const normalizar = (texto: string) =>
  texto
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/\s+/g, ' ')

/** Texto del campo «Título» que no pasa; vacío si sirve. El back decide. */
export function errorTitulo(titulo: string, otros: string[]) {
  if (!titulo.trim()) return 'Escribe un título.'
  if (otros.some((o) => normalizar(o) === normalizar(titulo)))
    return 'Ya hay un material con ese título en esa semana.'
  return ''
}

/** Código HTTP y texto de una acción que falló; sin código, no hubo respuesta. */
export function leerFallo(error: unknown) {
  const { cause, message } = error as Error
  return typeof cause === 'number'
    ? { estado: cause, texto: message }
    : { estado: 0, texto: 'No se pudo conectar con la API.' }
}

export type Fallar = (titulo: string, detalle: string) => void
