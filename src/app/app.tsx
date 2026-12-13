import { getToken, useAuth } from '@clerk/react'
import { RouterProvider } from '@tanstack/react-router'
import { registrarToken } from '@/lib/api/client'
import { AppProvider } from './provider'
import { router } from './router'

registrarToken(getToken)

function RouterConSesion() {
  const { isLoaded, isSignedIn } = useAuth()
  if (!isLoaded)
    return (
      <p role="status" className="p-6 text-texto-2">
        Cargando…
      </p>
    )
  return <RouterProvider router={router} context={{ auth: { isSignedIn } }} />
}

export function App() {
  return (
    <AppProvider>
      <RouterConSesion />
    </AppProvider>
  )
}
