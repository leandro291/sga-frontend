import type { ReactNode } from 'react'
import { LogoSga } from '@/components/logo-sga'
import { FondoFortaleza } from './fondo-fortaleza'

// Marca, título y formulario centrados sobre la fortaleza. Celular: el dibujo va
// entre el título y el formulario. Desde `lg`: llena la pantalla, por detrás.
export function PortadaIngreso({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-marino text-fondo">
      <main className="relative isolate flex flex-1 flex-col items-center lg:justify-center lg:bg-linear-to-b lg:from-10% lg:from-marino lg:to-marino-2 lg:py-6">
        <header className="flex flex-col items-center gap-2 px-6 pt-6 text-center lg:pt-0">
          <div className="flex items-center gap-3 lg:gap-4">
            <LogoSga sobreMarino />
          </div>
          <h1 className="font-bold text-28 leading-tight tracking-tight lg:mt-2 lg:text-44">
            Sistema de Gestión Académica
          </h1>
        </header>
        <FondoFortaleza />
        <div className="relative flex w-full justify-center px-4 text-texto max-lg:-mt-4 max-lg:pb-6 lg:mt-6">
          {children}
        </div>
      </main>
      <footer className="text-balance px-4 py-2 text-center text-13 text-sobre-marino-tenue">
        Mesa de ayuda del SGA: de lunes a viernes, de 08:00 a 17:00.
      </footer>
    </div>
  )
}
