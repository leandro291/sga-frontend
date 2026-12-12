import { useEffect, useRef, useState } from 'react'
import { Aviso, Avisos } from '@/components/aviso'
import { VisorPDF } from '@/components/visor-pdf'
import { useReconocimiento } from '../api/use-reconocimiento'

const BASE =
  'cursor-pointer flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 font-semibold text-15 focus-visible:outline-2 focus-visible:outline-accion focus-visible:outline-offset-2 aria-disabled:cursor-progress max-lg:min-h-12 max-lg:w-full'

function Icono({ ruta, ancho }: { ruta: string; ancho: number }) {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={ancho}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={ruta} />
    </svg>
  )
}

/**
 * Los botones del reconocimiento de un periodo del podio: «Imprimir» (abre el PDF en el
 * visor; solo en escritorio) y «Descargar PDF» (baja el archivo y lo avisa). Quien lo usa
 * lo pasa como `acciones` de `OrdenMerito`, que lo pinta dos veces (escritorio y celular):
 * por eso no lleva `id`. Con `key` por periodo, el estado no pasa de un periodo a otro.
 * Si falla, el aviso lo dice y los botones siguen disponibles.
 */
export function AccionesReconocimiento({ periodo }: { periodo: string }) {
  const reconocimiento = useReconocimiento()
  const [abierto, setAbierto] = useState<{ url: string; nombre: string }>()
  const [descargado, setDescargado] = useState('')
  const ocupado = reconocimiento.isPending
  const montado = useRef(true)

  useEffect(() => {
    montado.current = true
    return () => {
      montado.current = false
    }
  }, [])

  function cerrar() {
    if (abierto) URL.revokeObjectURL(abierto.url)
    setAbierto(undefined)
  }

  function pedir(alTerminar: (pdf: { url: string; nombre: string }) => void) {
    if (ocupado) return
    setDescargado('')
    // `mutate(..., {onSuccess})` no corre si se desmontó (otro periodo): se revoca aquí.
    reconocimiento.mutateAsync({ periodo }).then(
      (pdf) =>
        montado.current ? alTerminar(pdf) : URL.revokeObjectURL(pdf.url),
      () => {}, // el error ya lo pinta `isError`
    )
  }

  function descargar({ url, nombre }: { url: string; nombre: string }) {
    const enlace = document.createElement('a')
    enlace.href = url
    enlace.download = nombre
    enlace.click()
    URL.revokeObjectURL(url)
    setDescargado(`Descarga iniciada: ${nombre}`)
  }

  return (
    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-2 max-lg:flex-col max-lg:items-stretch">
      {/* aria-disabled y no `disabled`: el foco no se pierde mientras prepara. */}
      <button
        type="button"
        aria-haspopup="dialog"
        aria-busy={ocupado}
        aria-disabled={ocupado}
        onClick={() => pedir(setAbierto)}
        className={`${BASE} border border-borde-campo bg-superficie text-texto max-lg:hidden`}
      >
        <Icono ruta="M6 9V3h12v6M6 18H4v-7h16v7h-2M7 14h10v7H7z" ancho={1.75} />
        Imprimir
      </button>
      <span
        role="status"
        className="text-15 text-texto-2 empty:hidden max-lg:text-center"
      >
        {descargado}
      </span>
      <button
        type="button"
        aria-busy={ocupado}
        aria-disabled={ocupado}
        onClick={() => pedir(descargar)}
        className={`${BASE} bg-accion text-superficie hover:bg-marino-2`}
      >
        <Icono ruta="M12 4v11M7 10l5 5 5-5M5 20h14" ancho={2} />
        Descargar PDF
      </button>
      {abierto && <VisorPDF {...abierto} abierto alCerrar={cerrar} />}
      <Avisos>
        {reconocimiento.isError && (
          <Aviso
            tono="peligro"
            titulo="No se pudo descargar el reconocimiento. Inténtalo de nuevo."
            alCerrar={reconocimiento.reset}
          />
        )}
      </Avisos>
    </div>
  )
}
