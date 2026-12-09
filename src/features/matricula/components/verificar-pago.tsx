import { Link } from '@tanstack/react-router'
import { useState } from 'react'
import { useReleerMatricula } from '../api/use-matricula'

/**
 * «Verificar pago» no paga ni escribe: vuelve a leer la matrícula y dice qué
 * leyó el back (la validación es suya). Vive en el panel porque el mensaje debe
 * sobrevivir a que la regla pase a «Pagado» y su botón desaparezca; `alPagar`
 * recibe entonces el foco que iba a quedar en el botón.
 */
export function useVerificarPago(alPagar: () => void) {
  const { releer, ocupado } = useReleerMatricula()
  const [mensaje, setMensaje] = useState('')

  async function verificar() {
    if (ocupado) return
    setMensaje('')
    const data = await releer()
    setMensaje(
      !data
        ? 'No se pudo verificar. Inténtalo de nuevo.'
        : data.deuda_pendiente
          ? 'Todavía no vemos tu pago. Puede tardar 24 horas.'
          : 'Pago verificado.',
    )
    if (data && !data.deuda_pendiente) alPagar()
  }

  return { verificar, ocupado, mensaje }
}

type Pago = ReturnType<typeof useVerificarPago>

// Sin `cn`: tailwind-merge toma `text-15` por un color y lo borra junto a `text-accion`.
const ENLACE =
  'flex items-center font-semibold text-15 text-accion hover:text-marino-2 focus-visible:outline-2 focus-visible:outline-accion focus-visible:outline-offset-2'

/** El enlace a «Deudas y pagos» y el botón; solo con la deuda pendiente. En el celular miden 44 px. */
export function VerificarPago({
  pago,
  movil,
}: {
  pago: Pago
  movil?: boolean
}) {
  const alto = movil ? 'min-h-11' : 'min-h-8'
  return (
    <span className="flex flex-wrap items-center gap-x-4 gap-y-0.5">
      <Link to="/deudas" className={`${ENLACE} ${alto}`}>
        Ver deudas y pagos
      </Link>
      <button
        type="button"
        aria-busy={pago.ocupado}
        aria-disabled={pago.ocupado}
        onClick={pago.verificar}
        className={`${ENLACE} ${alto} rounded-sm bg-transparent p-0`}
      >
        Verificar pago
      </button>
    </span>
  )
}

/** Región viva del resultado, el anuncio fiable (`aria-busy` en un botón no lo es); vacía no ocupa lugar. */
export function EstadoPago({ mensaje }: { mensaje: string }) {
  return (
    <p role="status" className="text-14 text-texto-2 empty:hidden">
      {mensaje}
    </p>
  )
}
