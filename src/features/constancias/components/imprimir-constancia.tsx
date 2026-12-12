import { useState } from 'react'
import { Aviso } from '@/components/aviso'
import { VisorPDF } from '@/components/visor-pdf'
import { cn } from '@/lib/utils'
import type { useConstancia } from '../api/use-constancia'
import { usePedirPdf } from '../api/use-pedir-pdf'

/** Aviso de error de la constancia: quien la usa lo pone dentro de su única región `Avisos`. */
export function AvisoConstancia({
  constancia,
}: {
  constancia: ReturnType<typeof useConstancia>
}) {
  return constancia.isError ? (
    <Aviso
      tono="peligro"
      titulo="No se pudo abrir la constancia. Inténtalo de nuevo."
      alCerrar={constancia.reset}
    />
  ) : null
}

/**
 * «Imprimir constancia»: pide el PDF con el token (`constancia`, de `useConstancia`; lo
 * crea quien lo usa para poner `AvisoConstancia` en su región de avisos), lo abre en el
 * visor y revoca la URL `blob:` al cerrarlo. Con error el botón queda disponible. Solo se
 * pinta con la matrícula completada (lo decide quien lo usa), que también pone su estilo
 * por `className` (sobre la franja marino en `/matricula`).
 */
export function ImprimirConstancia({
  constancia,
  periodo,
  numero,
  className,
}: {
  constancia: ReturnType<typeof useConstancia>
  periodo: string
  numero: string
  className?: string
}) {
  const [abierta, setAbierta] = useState<{ url: string; nombre: string }>()
  const ocupado = constancia.isPending
  const pedir = usePedirPdf(constancia)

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
        onClick={() => pedir({ periodo, numero }, setAbierta)}
        className={cn(
          'cursor-pointer flex min-h-11 items-center text-left font-semibold text-15 text-accion hover:text-marino-2 focus-visible:outline-2 focus-visible:outline-accion focus-visible:outline-offset-2 aria-disabled:cursor-progress',
          className,
        )}
      >
        {ocupado ? 'Preparando…' : 'Imprimir constancia'}
      </button>
      {abierta && <VisorPDF {...abierta} abierto alCerrar={cerrar} />}
    </>
  )
}
