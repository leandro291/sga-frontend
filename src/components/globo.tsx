import { useEffect, useState } from 'react'
import { Aviso } from './aviso'

const CIERRE_MS = 8000

/**
 * Globo de éxito: fijo arriba al centro, se cierra solo a los 8 s o con su
 * botón. Con el mouse encima o el foco dentro no corre el reloj (WCAG 2.2.1) y
 * al soltarlo vuelve a contar los 8 s. Sin movimiento si el usuario lo reduce.
 * El `role="status"` se monta vacío y el aviso entra en el efecto siguiente:
 * NVDA y JAWS no anuncian una región viva que nace ya con el texto.
 * Se monta cuando hay algo que decir y no repite: una vez cerrado, se queda así.
 */
export function Globo({ mensaje }: { mensaje: string }) {
  const [abierto, setAbierto] = useState(true)
  const [pausado, setPausado] = useState(false)
  const [listo, setListo] = useState(false)

  useEffect(() => setListo(true), [])

  useEffect(() => {
    if (!abierto || pausado) return
    const reloj = setTimeout(() => setAbierto(false), CIERRE_MS)
    return () => clearTimeout(reloj)
  }, [abierto, pausado])

  if (!abierto) return null
  return (
    <div
      role="status"
      onPointerEnter={(e) => e.pointerType === 'mouse' && setPausado(true)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && setPausado(false)}
      onFocus={() => setPausado(true)}
      onBlur={() => setPausado(false)}
      className="fixed inset-x-4 top-32 z-50 mx-auto max-w-95 motion-safe:fade-in motion-safe:slide-in-from-top-2 motion-safe:animate-in motion-safe:duration-200 lg:top-40.5"
    >
      {listo && (
        <Aviso
          tono="exito"
          titulo={mensaje}
          alCerrar={() => setAbierto(false)}
        />
      )}
    </div>
  )
}
