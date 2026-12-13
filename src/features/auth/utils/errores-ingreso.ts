// Error de Clerk → frase en español, por su `code`. Nunca el texto de Clerk, y
// ninguna frase dice si una cuenta existe: cuenta que no está, sin contraseña o
// con contraseña mala dan la misma; cuenta bloqueada y demasiados intentos, también.

export const CREDENCIALES = 'Código o contraseña incorrectos.'
export const CODIGO = 'El código es incorrecto o venció.'
export const SIN_CONEXION =
  'Sin conexión. Revisa tu internet e inténtalo de nuevo.'
export const GENERAL = 'No se pudo ingresar. Inténtalo de nuevo.'
const DEMASIADOS =
  'Demasiados intentos. Espera unos minutos o llama a la mesa de ayuda.'
const FILTRADA =
  'Esa contraseña apareció en una filtración de datos. Cámbiala por otra.'
const DEBIL = 'La contraseña no es lo bastante segura. Usa otra.'
const POCO_VARIADA =
  'La contraseña necesita mayúsculas, minúsculas, números y símbolos.'
export const SIN_ACCESO = 'Tu cuenta no tiene acceso.'

const FRASES: Record<string, string> = {
  form_identifier_not_found: CREDENCIALES,
  form_password_incorrect: CREDENCIALES,
  form_password_or_identifier_incorrect: CREDENCIALES,
  form_password_validation_failed: CREDENCIALES,
  strategy_for_user_invalid: CREDENCIALES,
  form_code_incorrect: CODIGO,
  verification_expired: CODIGO,
  verification_failed: CODIGO,
  too_many_requests: DEMASIADOS,
  user_locked: DEMASIADOS,
  form_password_pwned: FILTRADA,
  form_password_compromised: FILTRADA,
  form_password_untrusted: FILTRADA,
  form_new_password_matches_current:
    'La contraseña nueva debe ser distinta de la actual.',
  form_password_matches_identifier:
    'La contraseña no puede ser igual a tu código.',
  form_password_length_too_short: 'La contraseña es demasiado corta.',
  form_password_length_too_long: DEBIL,
  form_password_not_strong_enough: DEBIL,
  form_password_size_in_bytes_exceeded: DEBIL,
  not_allowed_access: SIN_ACCESO,
  external_account_not_found: SIN_ACCESO,
  sign_up_mode_restricted: SIN_ACCESO,
  sign_up_restricted_waitlist: SIN_ACCESO,
  network_error: SIN_CONEXION,
  clerk_offline: SIN_CONEXION,
}

/** Lo que `/ingresar/vuelta` deja en la URL (`?google=`): una clave, no un dato. */
export const AVISOS_GOOGLE = {
  'sin-acceso': 'Esa cuenta de Google no tiene acceso.',
  error: GENERAL,
}
export type AvisoGoogle = keyof typeof AVISOS_GOOGLE

// Los errores de la API traen el código en `errors[0]`; los del SDK, en `code`.
export function codigoDe(error: unknown): string {
  const e = error as { code?: string; errors?: { code: string }[] } | null
  return e?.errors?.[0]?.code ?? e?.code ?? ''
}

export function mensajeIngreso(error: unknown): string {
  const codigo = codigoDe(error)
  // Reglas de composición del Dashboard: un código por cada una que falte.
  if (codigo.startsWith('form_password_no_')) return POCO_VARIADA
  const frase = FRASES[codigo]
  if (frase) return frase
  // Sin red, clerk-js lanza un Error sin código.
  const texto = error instanceof Error ? error.message : ''
  return /network error/i.test(texto) ? SIN_CONEXION : GENERAL
}

/** Los métodos de Clerk devuelven `{ error }` en vez de lanzar. */
export async function exigir(llamada: Promise<{ error: unknown }>) {
  const { error } = await llamada
  if (error) throw error
}
