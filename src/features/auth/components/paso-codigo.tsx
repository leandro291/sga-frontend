import { type FormEvent, useId, useState } from 'react'
import { CODIGO } from '../utils/errores-ingreso'
import {
  BOTON,
  Campo,
  ENLACE,
  ligado,
  MensajeError,
  Tarjeta,
  useFoco,
} from './piezas-ingreso'

/** «Revisa tu correo»: lo usan la verificación al ingresar y la recuperación. */
export function PasoCodigo({
  boton,
  enviando,
  error,
  onCodigo,
  onReenviar,
  onVolver,
}: {
  boton: string
  enviando: boolean
  error: string
  onCodigo: (code: string) => void
  onReenviar: () => void
  onVolver: () => void
}) {
  const [vacio, setVacio] = useState(false)
  const idError = useId()
  const ref = useFoco(!enviando)
  const mensaje = vacio ? 'Escribe el código.' : error

  function verificar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    const code = String(
      new FormData(evento.currentTarget).get('codigo'),
    ).replace(/\s/g, '')
    setVacio(!code)
    if (code) onCodigo(code)
  }

  return (
    <Tarjeta ref={ref} titulo="Revisa tu correo" ocupado={enviando}>
      <form method="post" onSubmit={verificar} className="flex flex-col gap-4">
        <Campo
          etiqueta="Código"
          name="codigo"
          inputMode="numeric"
          autoComplete="one-time-code"
          {...ligado(vacio || error === CODIGO, idError)}
        />
        <MensajeError id={idError}>{mensaje}</MensajeError>
        <button type="submit" className={BOTON}>
          {enviando ? 'Ingresando…' : boton}
        </button>
      </form>
      <button
        type="button"
        className={ENLACE}
        onClick={() => {
          setVacio(false)
          onReenviar()
        }}
      >
        Reenviar código
      </button>
      <button type="button" className={ENLACE} onClick={onVolver}>
        Volver a ingresar
      </button>
    </Tarjeta>
  )
}
