import { act, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { falso, poner, reiniciar, signIn } from '../testing/clerk-falso'
import { VueltaGoogle } from './vuelta-google'

vi.mock(
  '@clerk/react',
  async () => (await import('../testing/clerk-falso')).moduloClerk,
)

const ir = vi.fn()
const alIngresar = vi.fn()
beforeEach(() => {
  reiniciar()
  ir.mockReset()
  alIngresar.mockReset()
  vi.stubGlobal('location', { assign: ir })
})
afterEach(() => vi.unstubAllGlobals())

const pintar = () => {
  render(<VueltaGoogle alIngresar={alIngresar} />)
  if (!falso.vuelta) throw new Error('sin HandleSSOCallback')
  return falso.vuelta
}
const app = (session: unknown) =>
  ({ session, decorateUrl: (url: string) => url }) as never

it('siempre se ve «Cargando…» y cómo volver', () => {
  pintar()
  expect(screen.getByRole('status')).toHaveTextContent('Cargando…')
  expect(
    screen.getByRole('link', { name: 'Volver a ingresar' }),
  ).toHaveAttribute('href', '/ingresar')
  expect(alIngresar).not.toHaveBeenCalled()
})

it('entra', () => {
  pintar().navigateToApp(app(null))
  expect(ir).toHaveBeenCalledWith('/')
})

it('con tarea pendiente vuelve a /ingresar, que la avisa', () => {
  pintar().navigateToApp(app({ currentTask: { key: 'reset-password' } }))
  expect(ir).not.toHaveBeenCalled()
  expect(alIngresar).toHaveBeenCalledWith()
})

it('pide verificación: envía el código y sigue en /ingresar', async () => {
  poner({ status: 'needs_second_factor' })
  const vuelta = pintar()
  await act(async () => vuelta.navigateToSignIn())
  expect(signIn.mfa.sendEmailCode).toHaveBeenCalledTimes(1)
  expect(alIngresar).toHaveBeenCalledWith(undefined)
})

it('sin acceso', () => {
  pintar().navigateToSignUp()
  expect(alIngresar).toHaveBeenCalledWith('sin-acceso')
})

it.each([
  ['not_allowed_access', 'sin-acceso'],
  ['oauth_access_denied', 'error'],
])('rechazo sin navegación (%s): regresa con «%s»', (code, aviso) => {
  poner({
    firstFactorVerification: {
      error: { code },
      externalVerificationRedirectURL: null,
    },
  })
  pintar()
  expect(alIngresar).toHaveBeenCalledWith(aviso)
})
