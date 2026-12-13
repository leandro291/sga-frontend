// `@clerk/react` simulado: un `signIn` cuyo estado cambia y vuelve a pintar.
// Se usa con `vi.mock('@clerk/react', ...)`; nada sale a la red.
import type { HandleSSOCallback } from '@clerk/react'
import { type ComponentProps, useSyncExternalStore } from 'react'
import { vi } from 'vitest'

const oyentes = new Set<() => void>()
let version = 0

function usePintado() {
  useSyncExternalStore(
    (oyente) => {
      oyentes.add(oyente)
      return () => oyentes.delete(oyente)
    },
    () => version,
  )
}

const bien = () => Promise.resolve({ error: null })
/** Fallo como lo devuelve la API de Clerk. */
export const fallo = (code: string) => ({
  error: { code: 'api_response_error', errors: [{ code, message: 'English' }] },
})

type Sesion = { currentTask?: { key: string } } | null
type Navegar = (datos: {
  session: Sesion
  decorateUrl: (url: string) => string
}) => unknown

export const falso = {
  sesion: null as Sesion,
  vuelta: undefined as ComponentProps<typeof HandleSSOCallback> | undefined,
  signOut: vi.fn(async () => {}),
}

export const signIn = {
  status: 'needs_identifier',
  id: undefined as string | undefined,
  identifier: null as string | null,
  isTransferable: false,
  existingSession: undefined,
  supportedSecondFactors: [] as { strategy: string }[],
  firstFactorVerification: {
    error: null as { code: string } | null,
    externalVerificationRedirectURL: null as URL | null,
  },
  create: vi.fn(),
  password: vi.fn(),
  sso: vi.fn(),
  finalize: vi.fn(),
  reset: vi.fn(),
  mfa: { sendEmailCode: vi.fn(), verifyEmailCode: vi.fn() },
  resetPasswordEmailCode: {
    sendCode: vi.fn(),
    verifyCode: vi.fn(),
    submitPassword: vi.fn(),
  },
}

/** Cambia el estado de Clerk, como al resolver una llamada. */
export function poner(cambios: Partial<typeof signIn>) {
  Object.assign(signIn, cambios)
  version++
  for (const oyente of oyentes) oyente()
}

/** Respuesta que deja `signIn` en `status`. */
export const pasaA = (status: string) => async () => {
  poner({ status })
  return { error: null }
}

export function reiniciar() {
  falso.sesion = null
  falso.vuelta = undefined
  falso.signOut.mockReset()
  Object.assign(signIn, {
    status: 'needs_identifier',
    id: undefined,
    identifier: null,
    supportedSecondFactors: [{ strategy: 'email_code' }],
    firstFactorVerification: {
      error: null,
      externalVerificationRedirectURL: null,
    },
  })
  for (const metodo of [
    signIn.create,
    signIn.mfa.sendEmailCode,
    signIn.resetPasswordEmailCode.sendCode,
  ])
    metodo.mockReset().mockImplementation(bien)
  signIn.password.mockReset().mockImplementation(pasaA('complete'))
  signIn.mfa.verifyEmailCode.mockReset().mockImplementation(pasaA('complete'))
  signIn.resetPasswordEmailCode.verifyCode
    .mockReset()
    .mockImplementation(pasaA('needs_new_password'))
  signIn.resetPasswordEmailCode.submitPassword
    .mockReset()
    .mockImplementation(pasaA('complete'))
  signIn.sso.mockReset().mockImplementation(async () => {
    signIn.firstFactorVerification.externalVerificationRedirectURL = new URL(
      'https://accounts.example.com',
    )
    return { error: null }
  })
  signIn.finalize
    .mockReset()
    .mockImplementation(async ({ navigate }: { navigate: Navegar }) => {
      await navigate({ session: falso.sesion, decorateUrl: (url) => url })
      return { error: null }
    })
  signIn.reset.mockReset().mockImplementation(async () => {
    poner({ status: 'needs_identifier', id: undefined })
    return { error: null }
  })
}

export const moduloClerk = {
  useSignIn: () => {
    usePintado()
    return { signIn }
  },
  useSession: () => {
    usePintado()
    return { session: falso.sesion }
  },
  useClerk: () => ({ signOut: falso.signOut }),
  HandleSSOCallback: (props: ComponentProps<typeof HandleSSOCallback>) => {
    falso.vuelta = props
    return null
  },
}
