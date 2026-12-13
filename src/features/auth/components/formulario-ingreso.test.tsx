import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import {
  fallo,
  falso,
  pasaA,
  poner,
  reiniciar,
  signIn,
} from '../testing/clerk-falso'
import { FormularioIngreso } from './formulario-ingreso'

vi.mock(
  '@clerk/react',
  async () => (await import('../testing/clerk-falso')).moduloClerk,
)

const ir = vi.fn()
beforeEach(() => {
  reiniciar()
  ir.mockReset()
  vi.stubGlobal('location', { assign: ir })
})
afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

const codigo = () => screen.getByLabelText('Código de estudiante o docente')
const clave = () => screen.getByLabelText('Contraseña')
const boton = (name: string) => screen.getByRole('button', { name })
const escribir = (campo: HTMLElement, value: string) =>
  fireEvent.change(campo, { target: { value } })
const pulsar = (name: string) => fireEvent.click(boton(name))

function enviar() {
  escribir(codigo(), ' 0000000000 ')
  escribir(clave(), 'inventada')
  pulsar('Ingresar')
}

it('código y contraseña a la vez, con sus atributos; la contraseña se puede ver', () => {
  render(<FormularioIngreso />)
  expect(codigo()).toHaveAttribute('autocomplete', 'username')
  expect(codigo()).toHaveAttribute('inputmode', 'numeric')
  expect(codigo()).toHaveAttribute('autocapitalize', 'none')
  expect(clave()).toHaveAttribute('autocomplete', 'current-password')
  expect(clave()).toHaveAttribute('type', 'password')
  pulsar('Mostrar contraseña')
  expect(clave()).toHaveAttribute('type', 'text')
  expect(boton('Ocultar contraseña')).toHaveAttribute('aria-pressed', 'true')
  // Enter envía porque «Ingresar» es el único botón de envío del formulario.
  const envios = clave().closest('form')?.querySelectorAll('[type="submit"]')
  expect(envios).toHaveLength(1)
  expect(envios?.[0]).toHaveTextContent('Ingresar')
})

it('campos vacíos: aviso propio, ligado al campo, sin llamar a Clerk', () => {
  render(<FormularioIngreso />)
  pulsar('Ingresar')
  expect(screen.getByRole('alert')).toHaveTextContent(
    'Escribe tu código y tu contraseña.',
  )
  expect(codigo()).toHaveAttribute('aria-invalid', 'true')
  expect(codigo()).toHaveAccessibleDescription(
    'Escribe tu código y tu contraseña.',
  )
  escribir(codigo(), '0000000000')
  pulsar('Ingresar')
  expect(screen.getByRole('alert')).toHaveTextContent('Escribe tu contraseña.')
  expect(codigo()).toHaveAttribute('aria-invalid', 'false')
  expect(clave()).toHaveFocus()
  expect(signIn.password).not.toHaveBeenCalled()
})

it('entra con un solo intento aunque se pulse dos veces, y sigue bloqueado', async () => {
  render(<FormularioIngreso />)
  escribir(codigo(), ' 0000000000 ')
  escribir(clave(), 'inventada')
  const formulario = clave().closest('form') as HTMLFormElement
  fireEvent.submit(formulario)
  fireEvent.submit(formulario)
  await vi.waitFor(() => expect(ir).toHaveBeenCalledWith('/'))
  expect(signIn.password).toHaveBeenCalledTimes(1)
  expect(signIn.password).toHaveBeenCalledWith({
    identifier: '0000000000',
    password: 'inventada',
  })
  expect(boton('Ingresando…')).toBeDisabled()
  expect(boton('Continuar con Google')).toBeDisabled()
  expect(codigo()).toBeDisabled()
})

it.each(['form_password_incorrect', 'form_identifier_not_found'])(
  '%s: el mismo mensaje en español y lo escrito intacto',
  async (code) => {
    signIn.password.mockImplementation(async () => fallo(code))
    render(<FormularioIngreso />)
    enviar()
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Código o contraseña incorrectos.',
    )
    expect(codigo()).toHaveValue(' 0000000000 ')
    expect(clave()).toHaveValue('inventada')
    expect(clave()).toHaveAccessibleDescription(
      'Código o contraseña incorrectos.',
    )
    expect(codigo()).toHaveFocus()
    expect(boton('Ingresar')).toBeEnabled()
    expect(ir).not.toHaveBeenCalled()
  },
)

it('sin conexión no llama a Clerk', () => {
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
  render(<FormularioIngreso />)
  enviar()
  expect(screen.getByRole('alert')).toHaveTextContent(/Sin conexión/)
  expect(signIn.password).not.toHaveBeenCalled()
})

it('con sesión ya abierta la cierra', async () => {
  signIn.password.mockImplementation(async () => fallo('session_exists'))
  render(<FormularioIngreso />)
  enviar()
  await vi.waitFor(() => expect(falso.signOut).toHaveBeenCalled())
})

it.each(['needs_client_trust', 'needs_second_factor'])(
  '%s: envía el código una vez, lo comprueba y entra',
  async (estado) => {
    signIn.password.mockImplementation(pasaA(estado))
    render(<FormularioIngreso />)
    enviar()
    const campo = await screen.findByLabelText('Código')
    expect(campo).toHaveAttribute('autocomplete', 'one-time-code')
    expect(campo).toHaveAttribute('inputmode', 'numeric')
    await vi.waitFor(() => expect(campo).toHaveFocus())
    expect(signIn.mfa.sendEmailCode).toHaveBeenCalledTimes(1)
    escribir(campo, '424 242')
    pulsar('Ingresar')
    await vi.waitFor(() => expect(ir).toHaveBeenCalledWith('/'))
    expect(signIn.mfa.verifyEmailCode).toHaveBeenCalledWith({ code: '424242' })
  },
)

it('código: vacío y malo avisan, se puede reenviar y volver', async () => {
  poner({ status: 'needs_client_trust' })
  signIn.mfa.verifyEmailCode.mockImplementation(async () =>
    fallo('form_code_incorrect'),
  )
  render(<FormularioIngreso />)
  // Al recargar no se reenvía solo.
  expect(signIn.mfa.sendEmailCode).not.toHaveBeenCalled()
  pulsar('Ingresar')
  expect(screen.getByRole('alert')).toHaveTextContent('Escribe el código.')
  escribir(screen.getByLabelText('Código'), '000000')
  pulsar('Ingresar')
  expect(
    await screen.findByText('El código es incorrecto o venció.'),
  ).toBeInTheDocument()
  expect(screen.getByLabelText('Código')).toHaveValue('000000')
  pulsar('Reenviar código')
  await vi.waitFor(() =>
    expect(signIn.mfa.sendEmailCode).toHaveBeenCalledTimes(1),
  )
  await vi.waitFor(() => expect(boton('Volver a ingresar')).toBeEnabled())
  pulsar('Volver a ingresar')
  expect(await screen.findByLabelText('Contraseña')).toBeInTheDocument()
  expect(signIn.reset).toHaveBeenCalled()
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
})

it('si el envío del código falla, la pantalla del código lo dice y deja reenviar', async () => {
  signIn.password.mockImplementation(pasaA('needs_client_trust'))
  signIn.mfa.sendEmailCode.mockImplementationOnce(async () =>
    fallo('too_many_requests'),
  )
  render(<FormularioIngreso />)
  enviar()
  expect(await screen.findByRole('alert')).toHaveTextContent(
    /Demasiados intentos/,
  )
  expect(boton('Reenviar código')).toBeEnabled()
})

it('sin código por correo no hay callejón: avisa y deja volver', async () => {
  poner({
    status: 'needs_second_factor',
    supportedSecondFactors: [{ strategy: 'totp' }],
  })
  render(<FormularioIngreso />)
  expect(screen.getByRole('alert')).toHaveTextContent(
    'No se puede verificar tu cuenta aquí. Llama a la mesa de ayuda.',
  )
  pulsar('Volver a ingresar')
  expect(await screen.findByLabelText('Contraseña')).toBeInTheDocument()
})

it('tarea pendiente: avisa y «Volver a ingresar» cierra la sesión', async () => {
  falso.sesion = { currentTask: { key: 'reset-password' } }
  render(<FormularioIngreso />)
  expect(screen.getByRole('alert')).toHaveTextContent(
    'Tu cuenta necesita un paso más. Llama a la mesa de ayuda.',
  )
  pulsar('Volver a ingresar')
  await vi.waitFor(() => expect(falso.signOut).toHaveBeenCalled())
})

it('si al entrar queda una tarea pendiente, no recarga', async () => {
  signIn.password.mockImplementation(async () => {
    falso.sesion = { currentTask: { key: 'reset-password' } }
    poner({ status: 'complete' })
    return { error: null }
  })
  render(<FormularioIngreso />)
  enviar()
  expect(
    await screen.findByText(/Tu cuenta necesita un paso más/),
  ).toBeInTheDocument()
  await vi.waitFor(() => expect(boton('Volver a ingresar')).toBeEnabled())
  expect(ir).not.toHaveBeenCalled()
})

it('needs_new_password pide la contraseña nueva', async () => {
  signIn.password.mockImplementation(pasaA('needs_new_password'))
  render(<FormularioIngreso />)
  enviar()
  expect(await screen.findByLabelText('Contraseña nueva')).toBeInTheDocument()
  expect(boton('Volver a ingresar')).toBeInTheDocument()
})

it('cualquier otro estado: frase general y el intento a medias se descarta', async () => {
  signIn.password.mockImplementation(async () => {
    poner({ status: 'needs_first_factor', id: 'sia_1' })
    return { error: null }
  })
  render(<FormularioIngreso />)
  enviar()
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'No se pudo ingresar. Inténtalo de nuevo.',
  )
  expect(boton('Ingresar')).toBeEnabled()
  await vi.waitFor(() => expect(signIn.reset).toHaveBeenCalled())
})

it('Google: pide la vuelta, bloquea y al regresar con «atrás» se reactiva', async () => {
  render(<FormularioIngreso />)
  pulsar('Continuar con Google')
  await vi.waitFor(() =>
    expect(signIn.sso).toHaveBeenCalledWith({
      strategy: 'oauth_google',
      redirectUrl: '/',
      redirectCallbackUrl: '/ingresar/vuelta',
    }),
  )
  expect(boton('Continuar con Google')).toBeDisabled()
  act(() => {
    window.dispatchEvent(
      new PageTransitionEvent('pageshow', { persisted: true }),
    )
  })
  expect(boton('Continuar con Google')).toBeEnabled()
})

it('Google que no da dirección a la que saltar no deja bloqueado', async () => {
  signIn.sso.mockImplementation(async () => ({ error: null }))
  render(<FormularioIngreso />)
  pulsar('Continuar con Google')
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'No se pudo ingresar.',
  )
  expect(boton('Continuar con Google')).toBeEnabled()
})

it('muestra el aviso con el que vuelve de Google', () => {
  render(<FormularioIngreso aviso="Esa cuenta de Google no tiene acceso." />)
  expect(screen.getByRole('alert')).toHaveTextContent(
    'Esa cuenta de Google no tiene acceso.',
  )
})
