import { useAuth } from '@clerk/react'
import { RouterProvider } from '@tanstack/react-router'
import { registrarToken } from '@/lib/api/client'
import { AppProvider } from './provider'
import { router } from './router'

function RouterConSesion() {
  const { isLoaded, isSignedIn, getToken } = useAuth()
  if (!isLoaded) return <p className="p-6 text-texto-2">Cargando…</p>
  // En el render y no en un efecto: los efectos de las rutas hijas (las
  // consultas) corren antes que los del padre y saldrían sin token.
  registrarToken(getToken)
  return <RouterProvider router={router} context={{ auth: { isSignedIn } }} />
}

export function App() {
  return (
    <AppProvider>
      <RouterConSesion />
    </AppProvider>
  )
}
