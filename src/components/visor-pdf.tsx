import { useEffect, useId, useRef, useSyncExternalStore } from 'react'

const ESCRITORIO = '(min-width: 64rem)'

function suscribir(aviso: () => void) {
  const consulta = matchMedia(ESCRITORIO)
  consulta.addEventListener('change', aviso)
  return () => consulta.removeEventListener('change', aviso)
}

const esEscritorio = () => matchMedia(ESCRITORIO).matches

const DOCUMENTO = 'M14 3H6v18h12V7zM14 3v4h4'

function IconoDocumento({ tamano }: { tamano: number }) {
  return (
    <svg
      width={tamano}
      height={tamano}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={DOCUMENTO} />
    </svg>
  )
}

/**
 * PDF a pantalla completa en un `<dialog>` modal: Esc, foco atrapado y vuelta
 * del foco al botón que lo abrió los da el navegador. En escritorio lo pinta
 * el visor del navegador; en el celular solo se descarga. El iframe se monta
 * solo abierto y en escritorio, para no pedir el PDF de más; sigue al ancho
 * de la ventana si se gira o redimensiona.
 */
export function VisorPDF({
  nombre,
  url,
  abierto,
  alCerrar,
}: {
  nombre: string
  url: string
  abierto: boolean
  alCerrar: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const titulo = useId()
  const escritorio = useSyncExternalStore(suscribir, esEscritorio) && abierto

  useEffect(() => {
    const dialogo = ref.current
    if (!dialogo) return
    if (abierto && !dialogo.open) dialogo.showModal()
    if (!abierto && dialogo.open) dialogo.close()
  }, [abierto])

  return (
    <dialog
      ref={ref}
      aria-labelledby={titulo}
      onClose={alCerrar}
      className="inset-0 m-0 h-full max-h-none w-full max-w-none flex-col overscroll-contain bg-texto/85 p-0 text-fondo backdrop:overflow-hidden backdrop:overscroll-contain open:flex motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200"
    >
      <div className="flex h-15 flex-none items-center gap-4 bg-texto pr-2.5 pl-4 lg:pl-7">
        <IconoDocumento tamano={18} />
        <h1
          id={titulo}
          className="min-w-0 flex-1 truncate font-semibold text-15"
        >
          {nombre}
        </h1>
        <button
          type="button"
          aria-label="Cerrar"
          onClick={() => ref.current?.close()}
          className="flex h-13 w-11 flex-none items-center justify-center rounded-md focus-visible:outline-2 focus-visible:outline-fondo focus-visible:outline-offset-2"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>
      <div className="min-h-0 flex-1 px-8 py-9.5 max-lg:hidden">
        {escritorio && (
          <iframe
            src={url}
            title={nombre}
            className="size-full bg-superficie"
          />
        )}
      </div>
      <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center lg:hidden">
        <IconoDocumento tamano={40} />
        <p className="break-all font-semibold text-15">{nombre}</p>
        <a
          href={url}
          download={nombre}
          className="flex h-12 items-center rounded-md bg-accion px-5 font-semibold text-15 text-superficie focus-visible:outline-2 focus-visible:outline-fondo focus-visible:outline-offset-2"
        >
          Descargar PDF
        </a>
      </div>
    </dialog>
  )
}
