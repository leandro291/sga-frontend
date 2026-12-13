import { useSignIn } from '@clerk/react'
import { type FormEvent, useId, useState } from 'react'
import { codigoDe, exigir } from '../utils/errores-ingreso'
import { CampoClave } from './campo-clave'
import { PasoCodigo } from './paso-codigo'
import {
  BOTON,
  Campo,
  ENLACE,
  ligado,
  MensajeError,
  Tarjeta,
  useFoco,
} from './piezas-ingreso'

// Clerk responde esto si la cuenta no existe o no tiene contraseña que cambiar.
// Se sigue igual que si existiera, para no revelar cuáles existen.
const SIN_CUENTA = new Set([
  'form_identifier_not_found',
  'strategy_for_user_invalid',
  'factor_not_found',
])

// Los límites por cuenta solo saltan si existe: tampoco se avisan.
const LIMITE = new Set(['too_many_requests', 'user_locked'])

/** Código de estudiante o docente → código del correo → contraseña nueva. */
export function RecuperarClave({
  enviando,
  error,
  enviar,
  continuar,
  onVolver,
}: {
  enviando: boolean
  error: string
  /** Bloquea la pantalla mientras corre `accion` y traduce sus errores. */
  enviar: (accion: () => Promise<boolean | undefined>) => void
  /** Sigue tras la contraseña: entra o pide verificación. */
  continuar: () => Promise<boolean | undefined>
  onVolver: () => void
}) {
  const { signIn } = useSignIn()
  const [enviado, setEnviado] = useState<'real' | 'ficticio'>()
  const [aviso, setAviso] = useState('')
  const idError = useId()
  // `complete` al recuperar: ya se guardó la contraseña y falta que `finalize`
  // entre. Sin `enviado`, viene de un ingreso normal cuyo `finalize` falló.
  const paso =
    signIn.status === 'needs_new_password' ||
    (signIn.status === 'complete' && enviado === 'real')
      ? 'clave'
      : 'cuenta'
  const ref = useFoco(!enviando && paso)

  function pedirCodigo(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    const identifier = String(
      new FormData(evento.currentTarget).get('codigo-recuperar'),
    ).trim()
    setAviso(identifier ? '' : 'Escribe tu código de estudiante o docente.')
    if (!identifier) return
    enviar(async () => {
      let existe = false
      try {
        await exigir(signIn.create({ identifier }))
        existe = true
        await exigir(signIn.resetPasswordEmailCode.sendCode())
        setEnviado('real')
      } catch (e) {
        // `too_many_requests` en `create` sí se avisa: le pasa a cualquier código.
        const codigo = codigoDe(e)
        const delata = existe ? LIMITE.has(codigo) : codigo === 'user_locked'
        if (!SIN_CUENTA.has(codigo) && !delata) throw e
        setEnviado('ficticio')
      }
      return undefined
    })
  }

  function guardar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    const datos = new FormData(evento.currentTarget)
    const password = String(datos.get('nueva'))
    const repetida = String(datos.get('confirmar'))
    const problema =
      !password || !repetida
        ? 'Escribe la contraseña nueva en los dos campos.'
        : password !== repetida
          ? 'Las contraseñas no coinciden.'
          : ''
    setAviso(problema)
    if (problema) return
    enviar(async () => {
      // Reintento con la contraseña ya guardada: Clerk no admite guardarla otra vez.
      if (signIn.status !== 'complete')
        await exigir(
          signIn.resetPasswordEmailCode.submitPassword({
            password,
            signOutOfOtherSessions: true,
          }),
        )
      return continuar()
    })
  }

  if (paso === 'clave')
    return (
      <Tarjeta ref={ref} titulo="Contraseña nueva" ocupado={enviando}>
        <form method="post" onSubmit={guardar} className="flex flex-col gap-4">
          {/* Para que el gestor de contraseñas sepa de qué cuenta es la nueva. */}
          <input
            type="text"
            autoComplete="username"
            defaultValue={signIn.identifier ?? ''}
            readOnly
            hidden
          />
          <CampoClave
            etiqueta="Contraseña nueva"
            name="nueva"
            autoComplete="new-password"
            {...ligado(!!(aviso || error), idError)}
          />
          <CampoClave
            etiqueta="Confirmar contraseña"
            name="confirmar"
            autoComplete="new-password"
            {...ligado(!!(aviso || error), idError)}
          />
          <MensajeError id={idError}>{aviso || error}</MensajeError>
          <button type="submit" className={BOTON}>
            {enviando ? 'Ingresando…' : 'Guardar contraseña'}
          </button>
        </form>
        <button type="button" className={ENLACE} onClick={onVolver}>
          Volver a ingresar
        </button>
      </Tarjeta>
    )

  if (enviado)
    return (
      <PasoCodigo
        boton="Continuar"
        enviando={enviando}
        error={error}
        onVolver={onVolver}
        onCodigo={(code) =>
          enviar(async () => {
            // Sin cuenta no hay código que valga: la misma respuesta que uno malo.
            if (enviado === 'ficticio') throw { code: 'form_code_incorrect' }
            await exigir(
              signIn.resetPasswordEmailCode.verifyCode({ code }),
            ).catch((e) => {
              throw LIMITE.has(codigoDe(e))
                ? { code: 'form_code_incorrect' }
                : e
            })
            return undefined
          })
        }
        onReenviar={() =>
          enviar(async () => {
            if (enviado === 'real')
              await exigir(signIn.resetPasswordEmailCode.sendCode()).catch(
                (e) => {
                  if (!LIMITE.has(codigoDe(e))) throw e
                },
              )
            return undefined
          })
        }
      />
    )

  return (
    <Tarjeta ref={ref} titulo="Restablecer contraseña" ocupado={enviando}>
      <form
        method="post"
        onSubmit={pedirCodigo}
        className="flex flex-col gap-4"
      >
        <Campo
          etiqueta="Código de estudiante o docente"
          name="codigo-recuperar"
          inputMode="numeric"
          autoComplete="username"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          {...ligado(!!aviso, idError)}
        />
        <MensajeError id={idError}>{aviso || error}</MensajeError>
        <button type="submit" className={BOTON}>
          {enviando ? 'Ingresando…' : 'Enviar código'}
        </button>
      </form>
      <button type="button" className={ENLACE} onClick={onVolver}>
        Volver a ingresar
      </button>
    </Tarjeta>
  )
}
