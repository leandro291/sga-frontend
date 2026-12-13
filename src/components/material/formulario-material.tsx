import { useId, useState } from 'react'
import { CampoArchivo } from '@/components/campo-archivo'
import {
  ACCIONES,
  BOTON,
  BOTON_PRINCIPAL,
  COLUMNA_ARCHIVO,
  campo,
  FILA_ARCHIVO,
  PANEL,
} from './clases'
import type { Edicion } from './edicion'
import { errorTitulo, type Fallar, leerFallo } from './formato'

const TIPOS = [
  { valor: 'archivo', texto: 'Archivo' },
  { valor: 'enlace', texto: 'Enlace' },
  { valor: 'grabacion', texto: 'Grabación' },
] as const

// La regla del lienzo; el back la repite y decide.
const URL_VALIDA = /^https?:\/\/\S+\.\S+/

/** Panel «Agregar material» de una semana: archivo, enlace o grabación. */
export function FormularioMaterial({
  seccionId,
  semana,
  titulos,
  edicion,
  alPublicar,
  alCancelar,
  alFallar,
}: {
  seccionId: number
  semana: number
  /** Títulos que ya tiene la semana. */
  titulos: string[]
  edicion: Edicion
  alPublicar: () => void
  alCancelar: () => void
  alFallar: Fallar
}) {
  const id = useId()
  const [tipo, setTipo] = useState<(typeof TIPOS)[number]['valor']>('archivo')
  const [titulo, setTitulo] = useState<string | null>(null)
  const [url, setUrl] = useState('')
  const [archivo, setArchivo] = useState<File | null>(null)
  const [enviando, setEnviando] = useState(false)
  // El `detail` del servidor, en el campo que corresponde; se borra al cambiar algo.
  const [rechazo, setRechazo] = useState<{
    campo: 'titulo' | 'archivo' | 'url'
    texto: string
  }>()
  const esArchivo = tipo === 'archivo'
  const direccion = url.trim()
  const direccionMala = direccion !== '' && !URL_VALIDA.test(direccion)
  // Al publicar, la semana se vuelve a leer y ya trae este título: no es repetido.
  const tituloMalo = enviando ? '' : errorTitulo(titulo ?? '', titulos)
  const listo =
    !errorTitulo(titulo ?? '', titulos) &&
    (esArchivo ? archivo !== null : direccion !== '' && !direccionMala)

  const errorDe = (campo: 'titulo' | 'archivo' | 'url') =>
    rechazo?.campo === campo ? rechazo.texto : ''
  // Sin haber escrito nada todavía, el título vacío no se marca.
  const eTitulo = errorDe('titulo') || (titulo === null ? '' : tituloMalo)
  const eUrl =
    errorDe('url') ||
    (direccionMala ? 'Escribe una dirección que empiece con https://' : '')

  async function publicar(e: React.FormEvent) {
    e.preventDefault()
    if (!listo || enviando) return
    setEnviando(true)
    setRechazo(undefined)
    const comun = { seccionId, semana, titulo: (titulo ?? '').trim() }
    try {
      if (tipo !== 'archivo')
        await edicion.agregarEnlace({ ...comun, tipo, url: direccion })
      else if (archivo) await edicion.subirArchivo({ ...comun, archivo })
      alPublicar()
    } catch (error) {
      const { estado, texto } = leerFallo(error)
      if (estado === 409) setRechazo({ campo: 'titulo', texto })
      else if (estado === 422)
        setRechazo({ campo: esArchivo ? 'archivo' : 'url', texto })
      else alFallar('No se pudo publicar el material', texto)
      setEnviando(false)
    }
  }

  return (
    <form
      noValidate
      onSubmit={publicar}
      aria-label={`Agregar material a la semana ${semana}`}
      className={PANEL}
    >
      <fieldset className="flex min-w-0 flex-col max-lg:basis-full">
        <legend className="mb-2 font-semibold text-15">Tipo</legend>
        <div className="flex flex-wrap gap-2">
          {TIPOS.map((t) => (
            <label
              key={t.valor}
              className={`flex h-12 cursor-pointer items-center gap-2 rounded-md border px-4 font-semibold text-15 max-lg:grow ${tipo === t.valor ? 'border-accion bg-accion-suave' : 'border-borde-campo bg-superficie'}`}
            >
              <input
                type="radio"
                name={`${id}-tipo`}
                checked={tipo === t.valor}
                onChange={() => {
                  setTipo(t.valor)
                  // El campo de archivo se desmonta: lo elegido se pierde.
                  setArchivo(null)
                  setRechazo(undefined)
                }}
                className="accent-accion"
              />
              {t.texto}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="flex min-w-0 grow basis-55 flex-col gap-2">
        <label htmlFor={`${id}-titulo`} className="font-semibold text-15">
          Título
        </label>
        <input
          id={`${id}-titulo`}
          type="text"
          maxLength={120}
          value={titulo ?? ''}
          onChange={(e) => {
            setTitulo(e.target.value)
            setRechazo(undefined)
          }}
          aria-invalid={!!eTitulo}
          aria-describedby={`${id}-titulo-error`}
          className={campo(eTitulo)}
        />
        <span
          id={`${id}-titulo-error`}
          aria-live="polite"
          className="font-semibold text-14 text-peligro"
        >
          {eTitulo}
        </span>
      </div>

      <div className={FILA_ARCHIVO}>
        <div className={COLUMNA_ARCHIVO}>
          {esArchivo ? (
            <CampoArchivo
              id={`${id}-archivo`}
              etiqueta="Archivo"
              formatos={['PDF', 'PPTX', 'DOCX', 'XLSX', 'ZIP']}
              error={errorDe('archivo')}
              alCambiar={(a) => {
                setArchivo(a)
                setRechazo(undefined)
              }}
            />
          ) : (
            <div className="flex flex-col gap-2">
              <label htmlFor={`${id}-url`} className="font-semibold text-15">
                {tipo === 'grabacion'
                  ? 'Enlace de la grabación'
                  : 'Dirección del enlace'}
              </label>
              <input
                id={`${id}-url`}
                type="url"
                placeholder="https://"
                maxLength={2048}
                value={url}
                onChange={(e) => {
                  setUrl(e.target.value)
                  setRechazo(undefined)
                }}
                aria-invalid={!!eUrl}
                aria-describedby={`${id}-url-error`}
                className={campo(eUrl)}
              />
              <span
                id={`${id}-url-error`}
                aria-live="polite"
                className="font-semibold text-14 text-peligro"
              >
                {eUrl}
              </span>
            </div>
          )}
        </div>

        <div className={ACCIONES}>
          <button
            type="submit"
            disabled={!listo || enviando}
            className={`h-12 ${BOTON_PRINCIPAL}`}
          >
            Publicar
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
