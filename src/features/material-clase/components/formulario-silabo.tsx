import { useId, useState } from 'react'
import { CampoArchivo } from '@/components/campo-archivo'
import type { Edicion } from '../api/use-cambiar-material'
import { BOTON, BOTON_PRINCIPAL, PANEL } from '../utils/clases'
import { type Fallar, leerFallo } from '../utils/formato'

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
      <div className="min-w-0 grow basis-55">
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
      <div className="flex gap-3">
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
    </form>
  )
}
