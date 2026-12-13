import type { useSignIn } from '@clerk/react'

type SignIn = ReturnType<typeof useSignIn>['signIn']

/** Equipo nuevo o segundo factor: hay que pedir un código. */
export const pideCodigo = ({ status }: SignIn) =>
  status === 'needs_client_trust' || status === 'needs_second_factor'

export const conCorreo = ({ supportedSecondFactors }: SignIn) =>
  supportedSecondFactors.some((factor) => factor.strategy === 'email_code')
