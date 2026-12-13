import { useState } from 'react'
import { useReleerMatricula } from '../api/use-matricula'

/**
 * «Verificar pago» no paga ni escribe: vuelve a leer la matrícula y dice qué
 * leyó el back (la validación es suya). Lo usa el panel porque el mensaje debe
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
