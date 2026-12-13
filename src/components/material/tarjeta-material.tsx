import { useEffect, useId, useRef, useState } from 'react'
import type { components } from '@/lib/api/schema'
import { foco } from '@/utils/estilos'
import { BOTON, BOTON_PRINCIPAL, campo } from './clases'
import type { Edicion } from './edicion'
import {
  errorTitulo,
  type Fallar,
  fechaPublicado,
  leerFallo,
  megas,
} from './formato'
import { Icono } from './icono'

type Material = components['schemas']['MaterialSemana']

const TIPOS = {
  archivo: {
    caja: 'bg-accion-suave text-marino-2',
    icono: 'M6 3h9l3 3v15H6zM9 12h6M9 16h4',
    accion: 'Descargar',
    iconoAccion: 'M12 4v11M7 10l5 5 5-5M5 20h14',
  },
  enlace: {
    caja: 'bg-dorado-suave text-dorado-texto',
    icono:
      'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
    accion: 'Abrir enlace',
    iconoAccion: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6',
  },
  grabacion: {
    caja: 'bg-marino text-resalte',
    icono: 'M3 6h12v12H3zM15 10l6-3v10l-6-3',
    accion: 'Ver grabación',
    iconoAccion: 'M7 5l12 7-12 7z',
  },
}

function datos(m: Material) {
  const fecha = fechaPublicado(m.publicado_en)
  if (m.tipo === 'enlace')
    return { etiqueta: 'URL', detalle: `Enlace externo · ${fecha}` }
  if (m.tipo === 'grabacion') return { etiqueta: 'VIDEO', detalle: fecha }
  return {
    etiqueta: m.formato?.toUpperCase(),
    detalle: m.bytes ? `${megas(m.bytes)} · ${fecha}` : fecha,
  }
}

const ICONO_BOTON = `flex size-11 flex-none items-center justify-center rounded-md border border-borde-campo bg-superficie disabled:text-texto-2 ${foco}`

/**
 * Un material de una semana. Con `edicion` se puede cambiar su título en el
 * sitio y quitarlo (con confirmación).
 */
export function TarjetaMaterial({
  material,
  otrosTitulos,
  edicion,
  alHecho,
  alQuitar,
  alFallar,
}: {
  material: Material
  /** Títulos de los demás materiales de la semana. */
  otrosTitulos: string[]
  edicion?: Edicion
  alHecho: (mensaje: string) => void
  alQuitar: () => void
  alFallar: Fallar
}) {
  const id = useId()
  const [nuevo, setNuevo] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)
  const [confirmando, setConfirmando] = useState(false)
  const dialogo = useRef<HTMLDialogElement>(null)
  const entrada = useRef<HTMLInputElement>(null)
  const lapiz = useRef<HTMLButtonElement>(null)
  const editaba = useRef(false)
  const editando = nuevo !== null
  const error =
    editando && !enviando ? errorTitulo(nuevo, otrosTitulos) : undefined
  const tipo = TIPOS[material.tipo]
  const { etiqueta, detalle } = datos(material)

  // El foco sigue a la edición: al campo al abrirla y al lápiz al cerrarla.
  useEffect(() => {
    if (editando) entrada.current?.focus()
    else if (editaba.current) lapiz.current?.focus()
    editaba.current = editando
  }, [editando])

  // Se abre cuando su contenido ya está puesto: así el foco cae en «Cancelar».
  useEffect(() => {
    if (confirmando) dialogo.current?.showModal()
  }, [confirmando])

  async function guardar(e: React.FormEvent) {
    e.preventDefault()
    if (!edicion || !editando || error || enviando) return
    setEnviando(true)
    try {
      await edicion.renombrar({ id: material.id, titulo: nuevo.trim() })
      setNuevo(null)
      alHecho('Título actualizado.')
    } catch (fallo) {
      alFallar('No se pudo cambiar el título', leerFallo(fallo).texto)
    } finally {
      setEnviando(false)
    }
  }

  async function quitar() {
    dialogo.current?.close()
    if (!edicion) return
    setEnviando(true)
    try {
      await edicion.quitar({ id: material.id })
      alQuitar()
    } catch (fallo) {
      alFallar('No se pudo quitar el material', leerFallo(fallo).texto)
      setEnviando(false)
    }
  }

  return (
    <li className="flex min-w-0 flex-col gap-3 rounded-lg border border-borde bg-superficie p-4">
      <div className="flex min-w-0 items-start gap-3">
        <span
          aria-hidden="true"
          className={`flex h-13 w-12 flex-none flex-col items-center justify-center gap-1 rounded-md ${tipo.caja}`}
        >
          <Icono d={tipo.icono} size={18} />
          <span className="font-extrabold text-13">{etiqueta}</span>
        </span>
        {!editando && (
          <span className="flex min-w-0 flex-1 flex-col gap-1">
            <span className="wrap-anywhere line-clamp-2 font-semibold text-15 leading-5">
              {material.titulo}
            </span>
            <span className="text-14 text-texto-2 tabular-nums">{detalle}</span>
          </span>
        )}
      </div>

      {editando ? (
        <form onSubmit={guardar} className="flex flex-wrap items-center gap-3">
          <input
            ref={entrada}
            type="text"
            maxLength={120}
            value={nuevo}
            onChange={(e) => setNuevo(e.target.value)}
            aria-label="Nuevo título"
            aria-invalid={!!error}
            aria-describedby={`${id}-error`}
            className={campo(error ?? '')}
          />
          <button
            type="submit"
            disabled={!!error || enviando}
            className={`h-12 ${BOTON_PRINCIPAL}`}
          >
            Guardar
          </button>
          <button
            type="button"
            onClick={() => setNuevo(null)}
            disabled={enviando}
            className={`h-12 ${BOTON}`}
          >
            Cancelar
          </button>
          <span
            id={`${id}-error`}
            aria-live="polite"
            className="basis-full font-semibold text-14 text-peligro empty:sr-only"
          >
            {error}
          </span>
        </form>
      ) : (
        <div className="mt-auto flex gap-2">
          <a
            href={material.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${tipo.accion}: ${material.titulo}`}
            className={`flex h-11 min-w-0 flex-1 items-center justify-center gap-2 rounded-md border border-borde-campo bg-superficie font-semibold text-15 text-marino-2 ${foco}`}
          >
            <Icono d={tipo.iconoAccion} />
            {tipo.accion}
          </a>
          {edicion && (
            <>
              <button
                ref={lapiz}
                type="button"
                onClick={() => setNuevo(material.titulo)}
                disabled={enviando}
                aria-label={`Editar ${material.titulo}`}
                className={`${ICONO_BOTON} text-texto`}
              >
                <Icono d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4" />
              </button>
              <button
                type="button"
                onClick={() => setConfirmando(true)}
                disabled={enviando}
                aria-label={`Quitar ${material.titulo}`}
                className={`${ICONO_BOTON} text-peligro`}
              >
                <Icono d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />
              </button>
            </>
          )}
        </div>
      )}

      {edicion && (
        <dialog
          ref={dialogo}
          onClose={() => setConfirmando(false)}
          aria-labelledby={`${id}-titulo`}
          aria-describedby={`${id}-texto`}
          className="m-auto w-100 max-w-11/12 overscroll-contain rounded-xl bg-superficie p-6 text-texto shadow-2xl backdrop:overflow-hidden backdrop:overscroll-contain backdrop:bg-texto/50 motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-95 motion-safe:duration-200"
        >
          {confirmando && (
            <>
              <h1
                id={`${id}-titulo`}
                className="wrap-anywhere font-bold text-18 text-marino"
              >
                ¿Quitar «{material.titulo}»?
              </h1>
              <p id={`${id}-texto`} className="mt-2 text-15 text-texto-2">
                No se puede deshacer.
              </p>
              {/* «Cancelar» va primero: al abrir, el foco empieza en la acción segura. */}
              <div className="mt-6 flex flex-wrap justify-end gap-3">
                <button
                  type="button"
                  onClick={() => dialogo.current?.close()}
                  className={`h-11 ${BOTON}`}
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={quitar}
                  className={`h-11 rounded-md bg-peligro px-6 font-semibold text-15 text-superficie ${foco}`}
                >
                  Quitar
                </button>
              </div>
            </>
          )}
        </dialog>
      )}
    </li>
  )
}
