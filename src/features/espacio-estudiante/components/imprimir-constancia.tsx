import { useState } from 'react'
import { Aviso, Avisos } from '@/components/aviso'
import { VisorPDF } from '@/components/visor-pdf'
import { cn } from '@/lib/utils'
import { useConstancia } from '../api/use-constancia'
import { foco } from '../utils/estilos'

/**
 * «Imprimir constancia»: pide el PDF con el token (hook), lo abre en el visor y
 * revoca la URL `blob:` al cerrarlo. Con error muestra un aviso y el botón queda
 * disponible. Solo se pinta con la matrícula completada (lo decide quien lo usa).
 */
export function ImprimirConstancia({
  periodo,
  numero,
  className,
}: {
  periodo: string
  numero: string
  className?: string
}) {
  const constancia = useConstancia()
  const [abierta, setAbierta] = useState<{ url: string; nombre: string }>()
  const ocupado = constancia.isPending

  function cerrar() {
    if (abierta) URL.revokeObjectURL(abierta.url)
    setAbierta(undefined)
  }

  return (
    <>
      {/* aria-disabled y no `disabled`: el foco no se pierde mientras prepara. */}
      <button
        type="button"
        aria-haspopup="dialog"
        aria-busy={ocupado}
        aria-disabled={ocupado}
        onClick={() => {
          if (ocupado) return
          constancia.mutate(`Constancia_Matricula_${periodo}_${numero}.pdf`, {
            onSuccess: setAbierta,
          })
        }}
        className={cn(
          'flex min-h-11 items-center text-left font-semibold text-15 text-accion hover:text-marino-2 aria-disabled:cursor-progress max-lg:border-atenuado max-lg:border-t max-lg:px-4',
          foco,
          className,
        )}
      >
        {ocupado ? 'Preparando…' : 'Imprimir constancia'}
      </button>
      {abierta && <VisorPDF {...abierta} abierto alCerrar={cerrar} />}
      <Avisos>
        {constancia.isError && (
          <Aviso
            tono="peligro"
            titulo="No se pudo abrir la constancia. Inténtalo de nuevo."
            alCerrar={constancia.reset}
          />
        )}
      </Avisos>
    </>
  )
}
