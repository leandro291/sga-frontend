import { type ReactNode, StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@/index.css'

// Muestras de `src/components/`, solo para desarrollo: sin Clerk, API ni rutas de la app.
export function montar(muestra: ReactNode) {
  createRoot(document.getElementById('root') as HTMLElement).render(
    <StrictMode>{muestra}</StrictMode>,
  )
}
