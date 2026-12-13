import { useState } from 'react'

// Igual que el CHECK de `material.bytes` en el backend: 10 MB.
const MAX_BYTES = 10 * 1024 * 1024

/** Texto del lienzo para un archivo que no pasa; vacío si sirve. */
function validar(archivo: File, formatos: string[]) {
  const ext =
    archivo.name.indexOf('.') > 0
      ? (archivo.name.split('.').pop() ?? '').toUpperCase()
      : ''
  if (!formatos.includes(ext)) {
    const lista =
      formatos.length === 1
        ? `un archivo ${formatos[0]}`
        : `${formatos.slice(0, -1).join(', ')} o ${formatos.at(-1)}`
    return `Formato no permitido. Usa ${lista}.`
  }
  if (archivo.size > MAX_BYTES) return 'El archivo pesa más de 10 MB.'
  if (archivo.size === 0) return 'El archivo está vacío.'
  return ''
}

/**
 * Campo de archivo con validación rápida (formato, vacío y 10 MB); el backend
 * valida de nuevo. No sube nada: entrega el archivo válido, o `null`, por
 * `alCambiar`. `error` muestra el error del servidor.
 */
export function CampoArchivo({
  id,
  etiqueta,
  formatos,
  alCambiar,
  error,
}: {
  id: string
  etiqueta: string
  /** Extensiones en mayúsculas, como en el lienzo: `['PDF', 'ZIP']`. */
  formatos: string[]
  alCambiar: (archivo: File | null) => void
  error?: string
}) {
  const [errorLocal, setErrorLocal] = useState('')
  const mensaje = errorLocal || error || ''
  const idError = `${id}-error`

  return (
    <span className="flex min-w-0 flex-col gap-2">
      <label htmlFor={id} className="font-semibold text-15">
        {etiqueta}
      </label>
      <input
        id={id}
        type="file"
        accept={formatos.map((f) => `.${f.toLowerCase()}`).join(',')}
        aria-invalid={mensaje !== ''}
        aria-describedby={mensaje ? idError : undefined}
        onChange={(e) => {
          const archivo = e.target.files?.[0]
          const err = archivo ? validar(archivo, formatos) : ''
          setErrorLocal(err)
          alCambiar(archivo && !err ? archivo : null)
        }}
        // Plantilla y no `cn`: `cn` quita `text-15` al ver `text-texto`.
        className={`h-12 w-full min-w-0 rounded-md bg-superficie px-3 py-1.5 text-15 text-texto file:mr-3 file:rounded-md file:border-0 file:bg-atenuado file:px-3 file:py-1.5 file:font-semibold file:text-texto focus-visible:outline-2 focus-visible:outline-accion focus-visible:outline-offset-2 ${mensaje ? 'border-2 border-peligro' : 'border border-borde-campo border-dashed'}`}
      />
      {/* Siempre montado: el lector de pantalla anuncia el texto que cambia. */}
      <span
        id={idError}
        aria-live="polite"
        className="font-semibold text-14 text-peligro"
      >
        {mensaje}
      </span>
    </span>
  )
}
