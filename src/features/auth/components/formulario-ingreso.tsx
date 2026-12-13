import { useClerk, useSession, useSignIn } from '@clerk/react'
import { type FormEvent, useEffect, useId, useRef, useState } from 'react'
import {
  CREDENCIALES,
  codigoDe,
  exigir,
  GENERAL,
  mensajeIngreso,
  SIN_CONEXION,
} from '../utils/errores-ingreso'
import { conCorreo, pideCodigo } from '../utils/estado-ingreso'
import { CampoClave } from './campo-clave'
import { PasoCodigo } from './paso-codigo'
import {
  BOTON,
  BOTON_BORDE,
  Campo,
  ENLACE,
  ligado,
  MensajeError,
  Tarjeta,
  useFoco,
} from './piezas-ingreso'
import { RecuperarClave } from './recuperar-clave'

const YA_HAY_SESION = new Set([
  'session_exists',
  'identifier_already_signed_in',
])

/**
 * Ingreso propio sobre `useSignIn`. La pantalla sale del estado de Clerk (así
 * sobrevive a una recarga) y ninguna deja sin salida. Nada se registra ni se
 * guarda: ni contraseñas, ni códigos, ni el texto de los errores de Clerk.
 */
export function FormularioIngreso({ aviso = '' }: { aviso?: string }) {
  const { signIn } = useSignIn()
  const { session } = useSession()
  const clerk = useClerk()
  const [error, setError] = useState(aviso)
  const [faltan, setFaltan] = useState<string[]>([])
  const [recuperando, setRecuperando] = useState(false)
  const [enviando, setEnviando] = useState(false)
  // El estado tarda un render: la referencia corta el segundo clic.
  const ocupado = useRef(false)
  const idError = useId()
  const ref = useFoco(!enviando && (error || faltan.join()))

  // Con «atrás» desde Google el navegador restaura la página aún bloqueada.
  useEffect(() => {
    function volvio(evento: PageTransitionEvent) {
      if (!evento.persisted) return
      ocupado.current = false
      setEnviando(false)
    }
    window.addEventListener('pageshow', volvio)
    return () => window.removeEventListener('pageshow', volvio)
  }, [])

  // Un intento a medias (recarga, estado raro) impide empezar otro con Google.
  const sobra =
    !enviando &&
    !recuperando &&
    !!signIn.id &&
    (signIn.status === 'needs_identifier' ||
      signIn.status === 'needs_first_factor' ||
      signIn.status === 'needs_protect_check')
  useEffect(() => {
    if (sobra) signIn.reset()
  }, [sobra, signIn])

  /** `accion` devuelve `true` si la página se va: entonces sigue bloqueada. */
  async function enviar(accion: () => Promise<boolean | undefined>) {
    if (ocupado.current) return
    if (!navigator.onLine) return setError(SIN_CONEXION)
    ocupado.current = true
    setEnviando(true)
    setError('')
    try {
      if (await accion()) return
    } catch (e) {
      // Ya había sesión: se cierra y la página vuelve limpia.
      if (YA_HAY_SESION.has(codigoDe(e))) await clerk.signOut().catch(() => {})
      setError(mensajeIngreso(e))
    }
    ocupado.current = false
    setEnviando(false)
  }

  async function terminar() {
    // Cualquier otro estado: frase general.
    if (signIn.status !== 'complete') throw new Error(GENERAL)
    let seVa = false
    await exigir(
      signIn.finalize({
        navigate: async ({ session, decorateUrl }) => {
          // La sesión pendiente se avisa abajo, con `useSession`.
          if (session?.currentTask) return
          seVa = true
          window.location.assign(decorateUrl('/'))
        },
      }),
    )
    return seVa
  }

  async function continuar() {
    if (pideCodigo(signIn)) {
      if (conCorreo(signIn)) await exigir(signIn.mfa.sendEmailCode())
      return undefined
    }
    if (signIn.status === 'needs_new_password') return undefined
    return terminar()
  }

  async function volver() {
    setError('')
    setFaltan([])
    setRecuperando(false)
    try {
      await exigir(signIn.reset())
    } catch {
      setError(GENERAL)
    }
  }

  function ingresar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    const datos = new FormData(evento.currentTarget)
    const identifier = String(datos.get('codigo-ingreso')).trim()
    const password = String(datos.get('clave'))
    const vacios = [
      ...(identifier ? [] : ['codigo']),
      ...(password ? [] : ['clave']),
    ]
    setFaltan(vacios)
    if (vacios.length) return setError('')
    enviar(async () => {
      await exigir(signIn.password({ identifier, password }))
      return continuar()
    })
  }

  function conGoogle() {
    setFaltan([])
    enviar(async () => {
      await exigir(
        signIn.sso({
          strategy: 'oauth_google',
          redirectUrl: '/',
          redirectCallbackUrl: '/ingresar/vuelta',
        }),
      )
      // Sin dirección de Google no habrá salto: mejor avisar que quedar bloqueado.
      if (!signIn.firstFactorVerification.externalVerificationRedirectURL)
        throw new Error(GENERAL)
      return true
    })
  }

  if (session?.currentTask)
    return (
      <SinSalida
        mensaje="Tu cuenta necesita un paso más. Llama a la mesa de ayuda."
        error={error}
        enviando={enviando}
        onVolver={() =>
          enviar(async () => {
            await clerk.signOut()
            return true
          })
        }
      />
    )

  if (pideCodigo(signIn)) {
    if (!conCorreo(signIn))
      return (
        <SinSalida
          mensaje="No se puede verificar tu cuenta aquí. Llama a la mesa de ayuda."
          error={error}
          enviando={enviando}
          onVolver={volver}
        />
      )
    return (
      <PasoCodigo
        boton="Ingresar"
        enviando={enviando}
        error={error}
        onVolver={volver}
        onCodigo={(code) =>
          enviar(async () => {
            await exigir(signIn.mfa.verifyEmailCode({ code }))
            return terminar()
          })
        }
        onReenviar={() =>
          enviar(async () => {
            await exigir(signIn.mfa.sendEmailCode())
            return undefined
          })
        }
      />
    )
  }

  if (recuperando || signIn.status === 'needs_new_password')
    return (
      <RecuperarClave
        enviando={enviando}
        error={error}
        enviar={enviar}
        continuar={continuar}
        onVolver={volver}
      />
    )

  const vacio =
    faltan.length === 2
      ? 'Escribe tu código y tu contraseña.'
      : faltan[0] === 'codigo'
        ? 'Escribe tu código de estudiante o docente.'
        : faltan[0] === 'clave'
          ? 'Escribe tu contraseña.'
          : ''
  const mal = (campo: string) =>
    faltan.includes(campo) || error === CREDENCIALES

  return (
    <Tarjeta ref={ref} titulo="Ingresar" ocupado={enviando}>
      <form method="post" onSubmit={ingresar} className="flex flex-col gap-4">
        <Campo
          etiqueta="Código de estudiante o docente"
          name="codigo-ingreso"
          inputMode="numeric"
          autoComplete="username"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          {...ligado(mal('codigo'), idError)}
        />
        <CampoClave
          etiqueta="Contraseña"
          name="clave"
          autoComplete="current-password"
          {...ligado(mal('clave'), idError)}
        />
        <MensajeError id={idError}>{vacio || error}</MensajeError>
        <button
          type="button"
          className={`${ENLACE} -my-2 self-start`}
          onClick={() => {
            setError('')
            setFaltan([])
            setRecuperando(true)
          }}
        >
          ¿Olvidaste tu contraseña?
        </button>
        <button type="submit" className={BOTON}>
          {enviando ? 'Ingresando…' : 'Ingresar'}
        </button>
      </form>
      <p className="flex items-center gap-3 text-14 text-texto-2 before:h-px before:flex-1 before:bg-borde after:h-px after:flex-1 after:bg-borde">
        o
      </p>
      <button type="button" className={BOTON_BORDE} onClick={conGoogle}>
        Continuar con Google
      </button>
    </Tarjeta>
  )
}

/** Lo que aquí no se puede resolver: se avisa y se deja volver. */
function SinSalida({
  mensaje,
  error,
  enviando,
  onVolver,
}: {
  mensaje: string
  error: string
  enviando: boolean
  onVolver: () => void
}) {
  return (
    <Tarjeta titulo="Ingresar" ocupado={enviando}>
      <MensajeError>{mensaje}</MensajeError>
      <MensajeError>{error}</MensajeError>
      <button type="button" className={BOTON} onClick={onVolver}>
        Volver a ingresar
      </button>
    </Tarjeta>
  )
}
