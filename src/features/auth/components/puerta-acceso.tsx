import type { ReactNode } from 'react'
import { useYo } from '../api/use-yo'
import { CerrarSesion } from './cerrar-sesion'

// Con sesión de Clerk viva, un 401 es un error de configuración (azp, clave):
// no se cierra la sesión sola para que no pase en silencio.
const avisos: Record<number, { mensaje: string; boton: string }> = {
  401: { mensaje: 'Tu sesión no es válida.', boton: 'Ingresar de nuevo' },
  403: {
    mensaje:
      'No pudimos darte acceso al SGA con esta cuenta. Pide a quien administra el SGA que revise tu rol y tu correo institucional, y vuelve a ingresar.',
    boton: 'Cerrar sesión',
  },
}

export function PuertaAcceso({ children }: { children: ReactNode }) {
  const { isPending, error } = useYo()

  if (isPending)
    return (
      <main>
        <p role="status" className="p-6 text-texto-2">
          Cargando…
        </p>
      </main>
    )
  if (!error) return children

  const aviso = avisos[error.cause as number]
  // Del 503 se muestra el motivo que da la API (p. ej., no hay matrícula abierta).
  const motivo = error.cause === 503 ? error.message : ''
  return (
    <main className="mx-auto max-w-md p-6">
      <p role="alert" className="text-peligro">
        {aviso?.mensaje ?? (motivo || 'No se pudo conectar con la API.')}
      </p>
      {aviso && <CerrarSesion texto={aviso.boton} />}
    </main>
  )
}
