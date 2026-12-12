/**
 * Las acciones que `MaterialSemanas` recibe en modo editable. Cada una se
 * resuelve cuando la lectura ya se volvió a pedir, o falla con el `detail`.
 */
export type Edicion = {
  subirArchivo: (v: {
    seccionId: number
    semana: number
    titulo: string
    archivo: File
  }) => Promise<void>
  subirSilabo: (v: { seccionId: number; archivo: File }) => Promise<void>
  agregarEnlace: (v: {
    seccionId: number
    tipo: 'enlace' | 'grabacion'
    semana: number
    titulo: string
    url: string
  }) => Promise<void>
  renombrar: (v: { id: number; titulo: string }) => Promise<void>
  quitar: (v: { id: number }) => Promise<void>
}
