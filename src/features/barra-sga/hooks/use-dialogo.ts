import { type PointerEvent, useCallback, useRef, useState } from 'react'

// Safari no tiene `closedby`: presionar y soltar fuera del cuadro lo cierra.
const sinClosedBy =
  typeof HTMLDialogElement !== 'undefined' &&
  !('closedBy' in HTMLDialogElement.prototype)

const afuera = (e: PointerEvent<HTMLDialogElement>) => {
  const r = e.currentTarget.getBoundingClientRect()
  return (
    e.clientX < r.left ||
    e.clientX > r.right ||
    e.clientY < r.top ||
    e.clientY > r.bottom
  )
}

/**
 * `<dialog>` modal: Esc, foco atrapado y vuelta del foco los da el navegador.
 * `abierto` alimenta el `aria-expanded` del botón que lo abre.
 */
export function useDialogo() {
  const ref = useRef<HTMLDialogElement>(null)
  const presionFuera = useRef(false)
  const [abierto, setAbierto] = useState(false)

  // Estables: la barra registra `abrir` en el atajo Ctrl K.
  const abrir = useCallback(() => {
    if (ref.current?.open) return
    ref.current?.showModal()
    setAbierto(true)
  }, [])
  const cerrar = useCallback(() => ref.current?.close(), [])

  return {
    abierto,
    abrir,
    cerrar,
    props: {
      ref,
      closedby: 'any' as const,
      onClose: () => setAbierto(false),
      ...(sinClosedBy && {
        onPointerDown: (e: PointerEvent<HTMLDialogElement>) => {
          presionFuera.current = afuera(e)
        },
        onPointerUp: (e: PointerEvent<HTMLDialogElement>) => {
          if (presionFuera.current && afuera(e)) ref.current?.close()
        },
      }),
    },
  }
}

export type Dialogo = ReturnType<typeof useDialogo>
