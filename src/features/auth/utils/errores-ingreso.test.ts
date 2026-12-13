import { expect, it } from 'vitest'
import { mensajeIngreso } from './errores-ingreso'

const api = (code: string) => ({
  code: 'api_response_error',
  errors: [{ code, message: 'Text in English' }],
})

it.each([
  ['form_password_incorrect', 'Código o contraseña incorrectos.'],
  ['form_identifier_not_found', 'Código o contraseña incorrectos.'],
  ['form_password_or_identifier_incorrect', 'Código o contraseña incorrectos.'],
  ['strategy_for_user_invalid', 'Código o contraseña incorrectos.'],
  ['form_code_incorrect', 'El código es incorrecto o venció.'],
  ['verification_expired', 'El código es incorrecto o venció.'],
  ['too_many_requests', /Demasiados intentos/],
  ['user_locked', /Demasiados intentos/],
  ['form_password_pwned', /filtración/],
  ['form_password_untrusted', /filtración/],
  ['form_new_password_matches_current', /distinta de la actual/],
  ['form_password_matches_identifier', /igual a tu código/],
  ['form_password_length_too_short', 'La contraseña es demasiado corta.'],
  ['form_password_not_strong_enough', /no es lo bastante segura/],
  ['form_password_no_uppercase', /mayúsculas/],
  ['form_password_no_special_char', /símbolos/],
  ['not_allowed_access', 'Tu cuenta no tiene acceso.'],
  ['uno_desconocido', 'No se pudo ingresar. Inténtalo de nuevo.'],
])('%s → %s', (code, frase) => {
  expect(mensajeIngreso(api(code))).toMatch(frase)
})

it('sin conexión y errores que no son de la API', () => {
  expect(mensajeIngreso({ code: 'network_error' })).toMatch(/Sin conexión/)
  expect(mensajeIngreso(new Error('ClerkJS: Network error at "x"'))).toMatch(
    /Sin conexión/,
  )
  expect(mensajeIngreso(undefined)).toBe(
    'No se pudo ingresar. Inténtalo de nuevo.',
  )
})
