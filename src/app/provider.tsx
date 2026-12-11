import { ClerkProvider } from '@clerk/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { env } from '@/config/env'
import {
  APARIENCIA_CLERK,
  TEXTOS_CLERK,
} from '@/features/auth/utils/apariencia-clerk'

const queryClient = new QueryClient()

// Sin routerPush/routerReplace: al entrar y al salir Clerk recarga la página,
// y así la caché de Query no guarda nada de la persona anterior.
export function AppProvider({ children }: { children: ReactNode }) {
  return (
    <ClerkProvider
      publishableKey={env.VITE_CLERK_PUBLISHABLE_KEY}
      afterSignOutUrl="/ingresar"
      localization={TEXTOS_CLERK}
      appearance={APARIENCIA_CLERK}
    >
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </ClerkProvider>
  )
}
