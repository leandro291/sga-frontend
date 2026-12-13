import { useId, useState } from 'react'
import { CampoArchivo } from '@/components/campo-archivo'
import {
  ACCIONES,
  BOTON,
  BOTON_PRINCIPAL,
  COLUMNA_ARCHIVO,
  FILA_ARCHIVO,
  PANEL,
} from './clases'
import type { Edicion } from './edicion'
import { type Fallar, leerFallo } from './formato'

/** Panel de la cabecera para subir o reemplazar el sílabo (solo PDF). */
export function FormularioSilabo({
  seccionId,
  edicion,
  alPublicar,
  alCancelar,
  alFallar,
}: {
  seccionId: number
  edicion: Edicion
  alPublicar: (nombre: string) => void
  alCancelar: () => void
  alFallar: Fallar
}) {
  const id = useId()
  const [archivo, setArchivo] = useState<File | null>(null)
  const [rechazo, setRechazo] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function publicar(e: React.FormEvent) {
    e.preventDefault()
    if (!archivo || enviando) return
    setEnviando(true)
    setRechazo('')
    try {
      await edicion.subirSilabo({ seccionId, archivo })
      alPublicar(archivo.name)
    } catch (error) {
      const { estado, texto } = leerFallo(error)
      if (estado === 409 || estado === 422) setRechazo(texto)
      else alFallar('No se pudo subir el sílabo', texto)
      setEnviando(false)
    }
  }

  return (
    <form onSubmit={publicar} aria-label="Sílabo" className={PANEL}>
      <div className={FILA_ARCHIVO}>
        <div className={COLUMNA_ARCHIVO}>
          <CampoArchivo
            id={`${id}-silabo`}
            etiqueta="Archivo PDF del sílabo"
            formatos={['PDF']}
            error={rechazo}
            alCambiar={(a) => {
              setArchivo(a)
              setRechazo('')
            }}
          />
        </div>
        <div className={ACCIONES}>
          <button
            type="submit"
            disabled={!archivo || enviando}
            className={`h-12 ${BOTON_PRINCIPAL}`}
          >
            Publicar sílabo
          </button>
          <button
            type="button"
            onClick={alCancelar}
            disabled={enviando}
            className={`h-12 ${BOTON}`}
          >
            Cancelar
          </button>
        </div>
      </div>
    </form>
  )
}
