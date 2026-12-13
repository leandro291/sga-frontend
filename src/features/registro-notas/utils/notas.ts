import type { components } from '@/lib/api/schema'

export type Registro = components['schemas']['RegistroDeNotas']
export type Celda = { detalle_id: number; codigo: string; nota: number | null }
/** Lo escrito en cada celda editable, por `detalle_id:código`; solo lo que se tocó. */
export type Borrador = Record<string, string>

export const clave = (detalle: number, codigo: string) => `${detalle}:${codigo}`

// Los encabezados cortos del lienzo; un código que no esté aquí sale tal cual.
const ETIQUETAS: Record<string, string> = {
  P1U1: 'Unidad 1',
  P1U2: 'Unidad 2',
  P1U3: 'Unidad 3',
  P1U4: 'Unidad 4',
  EP: 'Ex. parcial',
  EF: 'Ex. final',
  IF: 'Inv. formativa',
  RS: 'Resp. social',
}
export const etiqueta = (codigo: string) => ETIQUETAS[codigo] ?? codigo

/** De 0 a 20 con hasta 2 decimales; coma o punto. */
export const esNota = (texto: string) =>
  /^\d{1,2}([.,]\d{1,2})?$/.test(texto.trim()) && Number(aNota(texto)) <= 20

/** El número de lo escrito; `null` si está vacío. No valida: usa `esNota`. */
export function aNota(texto: string) {
  const limpio = texto.trim().replace(',', '.')
  return limpio === '' ? null : Number(limpio)
}

/** Una nota como se escribe en el campo: «14,25»; vacío si no hay. */
export const textoNota = (nota: number | null) =>
  nota === null ? '' : String(nota).replace('.', ',')

/** «2026-12-18» → «18-12-2026». */
export const fechaCorta = (iso: string) => iso.split('-').reverse().join('-')

/**
 * Lo que cambió el borrador respecto de lo guardado, solo en evaluaciones editables:
 * las celdas a enviar y los `detalle_id` con alguna celda que no es una nota.
 */
export function cambiosDe(registro: Registro, borrador: Borrador) {
  const editables = registro.evaluaciones.filter((e) => e.editable)
  const celdas: Celda[] = []
  const invalidos = new Set<number>()
  for (const a of registro.alumnos)
    for (const { codigo } of editables) {
      const texto = borrador[clave(a.detalle_id, codigo)]
      if (texto === undefined) continue
      if (texto.trim() !== '' && !esNota(texto)) invalidos.add(a.detalle_id)
      else if (aNota(texto) !== (a.notas[codigo] ?? null))
        celdas.push({ detalle_id: a.detalle_id, codigo, nota: aNota(texto) })
    }
  return { celdas, invalidos }
}

/** Los alumnos que aún tienen vacía alguna evaluación editable, con lo escrito y lo guardado. */
export function pendientesDe(registro: Registro, borrador: Borrador) {
  const editables = registro.evaluaciones.filter((e) => e.editable)
  const porCodigo = new Map(editables.map((e) => [e.codigo, 0]))
  const alumnos = new Set<number>()
  for (const a of registro.alumnos)
    for (const { codigo } of editables) {
      const texto = borrador[clave(a.detalle_id, codigo)]
      const vacia =
        texto === undefined ? a.notas[codigo] == null : texto.trim() === ''
      if (!vacia) continue
      alumnos.add(a.detalle_id)
      porCodigo.set(codigo, (porCodigo.get(codigo) ?? 0) + 1)
    }
  return { alumnos, porCodigo }
}
