import { useEffect, useRef } from 'react'

type Pdf = { url: string; nombre: string }

/**
 * Pide un PDF con una mutación que devuelve una URL `blob:` (`useConstancia`,
 * `useReconocimiento`) y llama a `alTerminar` con ella. Si el componente se desmontó con
 * la petición en vuelo, `onSuccess` no correría y la URL quedaría sin revocar: aquí se
 * revoca. Con una petición en curso no pide otra. El error de la petición lo pinta
 * `isError` de quien lo usa; el que lance `alTerminar` sale por `console.error`.
 */
export function usePedirPdf<V>(mutacion: {
  mutateAsync: (variables: V) => Promise<Pdf>
  isPending: boolean
}) {
  const montado = useRef(true)

  useEffect(() => {
    montado.current = true
    return () => {
      montado.current = false
    }
  }, [])

  return function pedir(variables: V, alTerminar: (pdf: Pdf) => void) {
    if (mutacion.isPending) return
    mutacion
      .mutateAsync(variables)
      .then(
        (pdf) =>
          montado.current ? alTerminar(pdf) : URL.revokeObjectURL(pdf.url),
        () => {},
      )
      .catch(console.error)
  }
}
