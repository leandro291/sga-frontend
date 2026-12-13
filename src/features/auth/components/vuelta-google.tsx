import { HandleSSOCallback, useSignIn } from '@clerk/react'
import { useEffect } from 'react'
import {
  type AvisoGoogle,
  mensajeIngreso,
  SIN_ACCESO,
} from '../utils/errores-ingreso'
import { conCorreo, pideCodigo } from '../utils/estado-ingreso'
import { ENLACE, Tarjeta } from './piezas-ingreso'

/** La vuelta desde Google: entra, pide verificación o regresa a `/ingresar`. */
export function VueltaGoogle({
  alIngresar,
}: {
  alIngresar: (aviso?: AvisoGoogle) => void
}) {
  const { signIn } = useSignIn()
  const fallo = signIn.firstFactorVerification.error
  // `HandleSSOCallback` no navega ante un rechazo (cancelar, cuenta no admitida).
  const rechazo = fallo && !signIn.isTransferable && !signIn.existingSession

  useEffect(() => {
    if (!rechazo) return
    alIngresar(mensajeIngreso(fallo) === SIN_ACCESO ? 'sin-acceso' : 'error')
  }, [rechazo, fallo, alIngresar])

  return (
    <Tarjeta titulo="Ingresar">
      <p role="status" className="text-texto-2">
        Cargando…
      </p>
      <a href="/ingresar" className={ENLACE}>
        Volver a ingresar
      </a>
      <HandleSSOCallback
        navigateToApp={({ session, decorateUrl }) => {
          // La sesión pendiente se avisa en `/ingresar`.
          if (session?.currentTask) return alIngresar()
          window.location.assign(decorateUrl('/'))
        }}
        navigateToSignIn={async () => {
          if (signIn.status === 'needs_new_password') return alIngresar()
          if (!pideCodigo(signIn)) return alIngresar('error')
          if (!conCorreo(signIn)) return alIngresar()
          const { error } = await signIn.mfa.sendEmailCode()
          alIngresar(error ? 'error' : undefined)
        }}
        // No hay registro: una cuenta de Google sin invitación acaba aquí.
        navigateToSignUp={() => alIngresar('sin-acceso')}
      />
    </Tarjeta>
  )
}
