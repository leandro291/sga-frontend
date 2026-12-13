import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { fallo, pasaA, poner, reiniciar, signIn } from '../testing/clerk-falso'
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
afterEach(() => vi.unstubAllGlobals())

const escribir = (etiqueta: string, value: string) =>
  fireEvent.change(screen.getByLabelText(etiqueta), { target: { value } })
const pulsar = (name: string) =>
  fireEvent.click(screen.getByRole('button', { name }))

function pedirCodigo() {
  pulsar('¿Olvidaste tu contraseña?')
  expect(
    screen.getByRole('heading', { name: 'Restablecer contraseña' }),
  ).toBeInTheDocument()
  escribir('Código de estudiante o docente', '0000000000')
  pulsar('Enviar código')
}

async function hastaLaClave() {
  pedirCodigo()
  await screen.findByRole('heading', { name: 'Revisa tu correo' })
  escribir('Código', '424242')
  pulsar('Continuar')
  await screen.findByRole('heading', { name: 'Contraseña nueva' })
}

function guardar(nueva: string, repetida = nueva) {
  escribir('Contraseña nueva', nueva)
  escribir('Confirmar contraseña', repetida)
  pulsar('Guardar contraseña')
}

it('recorrido completo: código, contraseña nueva, cierra las otras sesiones y entra', async () => {
  signIn.create.mockImplementation(async ({ identifier }) => {
    poner({ status: 'needs_first_factor', identifier })
    return { error: null }
  })
  render(<FormularioIngreso />)
  await hastaLaClave()
  await vi.waitFor(() =>
    expect(document.activeElement).toBe(
      screen.getByLabelText('Contraseña nueva'),
    ),
  )
  expect(document.querySelector('input[autocomplete="username"]')).toHaveValue(
    '0000000000',
  )
  expect(signIn.create).toHaveBeenCalledWith({ identifier: '0000000000' })
  expect(signIn.resetPasswordEmailCode.sendCode).toHaveBeenCalledTimes(1)
  expect(signIn.resetPasswordEmailCode.verifyCode).toHaveBeenCalledWith({
    code: '424242',
  })
  expect(screen.getByLabelText('Contraseña nueva')).toHaveAttribute(
    'autocomplete',
    'new-password',
  )
  guardar('Inventada-2026')
  await vi.waitFor(() => expect(ir).toHaveBeenCalledWith('/'))
  expect(signIn.resetPasswordEmailCode.submitPassword).toHaveBeenCalledWith({
    password: 'Inventada-2026',
    signOutOfOtherSessions: true,
  })
})

it('mientras entra tras guardar, no vuelve a «Revisa tu correo»', async () => {
  signIn.finalize.mockImplementation(() => new Promise(() => {}))
  render(<FormularioIngreso />)
  await hastaLaClave()
  guardar('Inventada-2026')
  await vi.waitFor(() => expect(signIn.finalize).toHaveBeenCalled())
  expect(
    screen.getByRole('heading', { name: 'Contraseña nueva' }),
  ).toBeInTheDocument()
})

it('si `finalize` falla tras guardar, reintentar entra sin guardar otra vez', async () => {
  signIn.finalize.mockImplementationOnce(async () => fallo('unexpected_error'))
  // Clerk rechaza una segunda contraseña en un intento ya `complete`.
  signIn.resetPasswordEmailCode.submitPassword
    .mockImplementationOnce(pasaA('complete'))
    .mockImplementation(async () => fallo('unexpected_error'))
  render(<FormularioIngreso />)
  await hastaLaClave()
  guardar('Inventada-2026')
  await screen.findByRole('alert')
  await vi.waitFor(() =>
    expect(
      screen.getByRole('button', { name: 'Guardar contraseña' }),
    ).toBeInTheDocument(),
  )
  pulsar('Guardar contraseña')
  await vi.waitFor(() => expect(ir).toHaveBeenCalledWith('/'))
  expect(signIn.resetPasswordEmailCode.submitPassword).toHaveBeenCalledTimes(1)
})

it('si tras ingresar falla `finalize`, recuperar empieza pidiendo el código', async () => {
  signIn.finalize.mockImplementation(async () => fallo('unexpected_error'))
  render(<FormularioIngreso />)
  escribir('Código de estudiante o docente', '0000000000')
  escribir('Contraseña', 'Inventada-2026')
  pulsar('Ingresar')
  await screen.findByRole('alert')
  pulsar('¿Olvidaste tu contraseña?')
  expect(
    screen.getByRole('heading', { name: 'Restablecer contraseña' }),
  ).toBeInTheDocument()
})

it('campo vacío y error al pedir el código', async () => {
  render(<FormularioIngreso />)
  pulsar('¿Olvidaste tu contraseña?')
  pulsar('Enviar código')
  expect(screen.getByRole('alert')).toHaveTextContent(
    'Escribe tu código de estudiante o docente.',
  )
  expect(signIn.create).not.toHaveBeenCalled()
  signIn.create.mockImplementation(async () => fallo('too_many_requests'))
  escribir('Código de estudiante o docente', '0000000000')
  pulsar('Enviar código')
  expect(await screen.findByText(/Demasiados intentos/)).toBeInTheDocument()
})

it.each(['form_identifier_not_found', 'factor_not_found'])(
  '%s: sigue igual que con una cuenta que existe',
  async (code) => {
    signIn.create.mockImplementation(async () => fallo(code))
    render(<FormularioIngreso />)
    pedirCodigo()
    await screen.findByRole('heading', { name: 'Revisa tu correo' })
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    escribir('Código', '000000')
    pulsar('Continuar')
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'El código es incorrecto o venció.',
    )
    await vi.waitFor(() =>
      expect(
        screen.getByRole('button', { name: 'Reenviar código' }),
      ).toBeEnabled(),
    )
    pulsar('Reenviar código')
    expect(signIn.resetPasswordEmailCode.verifyCode).not.toHaveBeenCalled()
    expect(signIn.resetPasswordEmailCode.sendCode).not.toHaveBeenCalled()
  },
)

it('código malo, contraseñas distintas y contraseña rechazada', async () => {
  signIn.resetPasswordEmailCode.verifyCode.mockImplementationOnce(async () =>
    fallo('form_code_incorrect'),
  )
  signIn.resetPasswordEmailCode.submitPassword.mockImplementation(async () =>
    fallo('form_password_pwned'),
  )
  render(<FormularioIngreso />)
  pedirCodigo()
  await screen.findByRole('heading', { name: 'Revisa tu correo' })
  escribir('Código', '000000')
  pulsar('Continuar')
  expect(
    await screen.findByText('El código es incorrecto o venció.'),
  ).toBeInTheDocument()
  pulsar('Continuar')
  await screen.findByRole('heading', { name: 'Contraseña nueva' })
  pulsar('Guardar contraseña')
  expect(screen.getByRole('alert')).toHaveTextContent(
    'Escribe la contraseña nueva en los dos campos.',
  )
  guardar('una', 'otra')
  expect(screen.getByRole('alert')).toHaveTextContent(
    'Las contraseñas no coinciden.',
  )
  expect(signIn.resetPasswordEmailCode.submitPassword).not.toHaveBeenCalled()
  guardar('filtrada')
  expect(await screen.findByText(/filtración/)).toBeInTheDocument()
  expect(screen.getByLabelText('Contraseña nueva')).toHaveValue('filtrada')
})

it('si tras la contraseña pide verificación, envía el código', async () => {
  signIn.resetPasswordEmailCode.submitPassword.mockImplementation(
    pasaA('needs_second_factor'),
  )
  render(<FormularioIngreso />)
  await hastaLaClave()
  guardar('Inventada-2026')
  expect(
    await screen.findByRole('button', { name: 'Ingresar' }),
  ).toBeInTheDocument()
  expect(signIn.mfa.sendEmailCode).toHaveBeenCalledTimes(1)
})

it('cada paso tiene cómo volver', async () => {
  render(<FormularioIngreso />)
  await hastaLaClave()
  pulsar('Volver a ingresar')
  expect(await screen.findByLabelText('Contraseña')).toBeInTheDocument()
  pedirCodigo()
  await screen.findByRole('heading', { name: 'Revisa tu correo' })
  pulsar('Volver a ingresar')
  expect(await screen.findByLabelText('Contraseña')).toBeInTheDocument()
  pulsar('¿Olvidaste tu contraseña?')
  pulsar('Volver a ingresar')
  expect(await screen.findByLabelText('Contraseña')).toBeInTheDocument()
})

it('al recargar en needs_new_password se pide la contraseña nueva', () => {
  poner({ status: 'needs_new_password' })
  render(<FormularioIngreso />)
  expect(screen.getByLabelText('Contraseña nueva')).toBeInTheDocument()
  expect(signIn.reset).not.toHaveBeenCalled()
})

// El límite solo salta en cuentas que existen: avisarlo las delataría.
it.each(['create', 'sendCode'] as const)(
  '%s limitado en una cuenta que existe: sigue como una que no existe',
  async (paso) => {
    if (paso === 'create')
      signIn.create.mockImplementation(async () => fallo('user_locked'))
    else
      signIn.resetPasswordEmailCode.sendCode.mockImplementation(async () =>
        fallo('too_many_requests'),
      )
    render(<FormularioIngreso />)
    pedirCodigo()
    await screen.findByRole('heading', { name: 'Revisa tu correo' })
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  },
)

it('límite al verificar o reenviar: se ve igual que sin cuenta', async () => {
  signIn.resetPasswordEmailCode.verifyCode.mockImplementation(async () =>
    fallo('too_many_requests'),
  )
  render(<FormularioIngreso />)
  pedirCodigo()
  await screen.findByRole('heading', { name: 'Revisa tu correo' })
  escribir('Código', '424242')
  pulsar('Continuar')
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'El código es incorrecto o venció.',
  )
  signIn.resetPasswordEmailCode.sendCode.mockImplementation(async () =>
    fallo('too_many_requests'),
  )
  await vi.waitFor(() =>
    expect(
      screen.getByRole('button', { name: 'Reenviar código' }),
    ).toBeEnabled(),
  )
  pulsar('Reenviar código')
  await vi.waitFor(() =>
    expect(signIn.resetPasswordEmailCode.sendCode).toHaveBeenCalledTimes(2),
  )
  await vi.waitFor(() =>
    expect(screen.queryByRole('alert')).not.toBeInTheDocument(),
  )
})
