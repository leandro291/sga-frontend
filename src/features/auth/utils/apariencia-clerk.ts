import { esMX } from '@clerk/localizations'

// Cómo se ven y qué dicen los componentes de Clerk (muestras/lienzo/ingresar.html).
// Las clases ganan a los estilos de Clerk por la capa `clerk` de index.css.

const foco =
  'focus-visible:outline-2 focus-visible:outline-accion focus-visible:outline-offset-2 focus-visible:outline-solid'
const control = `h-12 lg:h-13 rounded-md text-16 shadow-none ${foco}`
const enlace = `font-semibold text-15 text-accion ${foco}`

export const APARIENCIA_CLERK = {
  cssLayerName: 'clerk',
  variables: {
    colorPrimary: 'var(--color-accion)',
    colorPrimaryForeground: 'var(--color-superficie)',
    colorForeground: 'var(--color-texto)',
    colorMutedForeground: 'var(--color-texto-2)',
    colorBackground: 'var(--color-superficie)',
    colorInput: 'var(--color-superficie)',
    colorInputForeground: 'var(--color-texto)',
    colorBorder: 'var(--color-borde)',
    colorRing: 'var(--color-accion)',
    colorNeutral: 'var(--color-texto)',
    colorDanger: 'var(--color-peligro)',
    fontFamily: 'var(--font-sans)',
    fontSize: '0.9375rem',
    borderRadius: '0.5rem',
  },
  elements: {
    rootBox: 'flex w-full justify-center',
    cardBox: 'w-full max-w-105 rounded-xl border border-borde shadow-none',
    card: 'gap-4 rounded-none border-0 px-4 py-6 shadow-none lg:gap-6 lg:p-11',
    header: 'text-left',
    headerTitle: 'font-bold text-18 text-marino lg:text-28',
    socialButtonsBlockButton: `${control} border border-borde-campo`,
    formFieldLabel: 'font-semibold text-15',
    // Clerk le pone un alto máximo de 36 px.
    formFieldInput: `${control} max-h-none border border-borde-campo aria-invalid:border-peligro`,
    formButtonPrimary: `${control} bg-accion font-semibold after:hidden`,
    formFieldAction: `${enlace} inline-flex min-h-11 items-center -my-2.5`,
    footerActionLink: enlace,
    formFieldErrorText: 'text-14 text-peligro',
  },
}

export const TEXTOS_CLERK = {
  ...esMX,
  formFieldLabel__emailAddress_username: 'Código de estudiante o docente',
  formFieldInputPlaceholder__emailAddress_username:
    'Código de estudiante o docente',
  signIn: {
    ...esMX.signIn,
    start: {
      ...esMX.signIn?.start,
      title: 'Ingresar',
      titleCombined: 'Ingresar',
      subtitle: '',
      subtitleCombined: '',
    },
  },
}
