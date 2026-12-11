import type { ReactNode } from 'react'
import { LogoSga } from '@/components/logo-sga'
import { COMUNICADOS } from '../utils/comunicados'

// Un solo HTML. Celular: cabecera marina, formulario y comunicados (título y
// fecha). Desde `lg`: el panel marino (cabecera y comunicados) a la izquierda y
// el formulario a la derecha.
export function PortadaIngreso({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col lg:grid lg:grid-cols-[37fr_35fr] lg:grid-rows-[auto_1fr]">
      <header className="grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-4 bg-marino px-6 pt-8 pb-13 text-fondo lg:flex lg:flex-col lg:items-start lg:gap-4 lg:px-17 lg:pt-14.5 lg:pb-0">
        <div className="flex items-center gap-3 lg:mb-8 lg:gap-4">
          <LogoSga sobreMarino />
        </div>
        <p className="flex h-6 items-center justify-self-end whitespace-pre rounded-full bg-resalte px-3 font-bold text-13 text-marino lg:h-8 lg:rounded-xl lg:px-4 lg:text-15">
          <span className="max-lg:hidden">Periodo académico </span>
          2026B
        </p>
        <h1 className="col-span-2 max-w-130 font-bold text-28 leading-tight tracking-tight lg:text-44">
          Sistema de Gestión Académica
        </h1>
      </header>

      <main className="-mt-8 flex justify-center px-4 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:items-center lg:px-8 lg:py-14.5">
        {children}
      </main>

      <aside className="flex flex-col gap-2 px-4 pt-4 pb-6 lg:gap-4 lg:bg-marino lg:px-17 lg:pt-12 lg:pb-14.5 lg:text-fondo">
        <h2 className="font-bold text-16 text-marino lg:text-18 lg:text-fondo">
          Comunicados
        </h2>
        <ul className="divide-y divide-borde overflow-hidden rounded-lg border border-borde bg-superficie lg:flex lg:max-w-140 lg:flex-col lg:gap-4 lg:divide-y-0 lg:overflow-visible lg:rounded-none lg:border-0 lg:bg-transparent">
          {COMUNICADOS.map((c) => (
            <li
              key={c.titulo}
              className="px-4 py-3 lg:grid lg:grid-cols-[auto_1fr] lg:gap-4.5 lg:rounded-lg lg:border lg:border-marino-2 lg:p-5.5"
            >
              <span
                aria-hidden="true"
                className="flex h-13 w-11 items-center justify-center rounded-md bg-marino-2 text-resalte max-lg:hidden"
              >
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d={c.trazo} />
                </svg>
              </span>
              <div className="flex flex-col gap-1">
                <h3 className="font-semibold text-15 leading-snug lg:text-16">
                  {c.titulo}
                </h3>
                <p className="text-14 text-texto-2 lg:order-first lg:text-sobre-marino-tenue">
                  {c.fecha}
                </p>
                <p className="text-15 text-sobre-marino-tenue leading-normal max-lg:hidden">
                  {c.texto}
                </p>
              </div>
            </li>
          ))}
        </ul>
        <p className="text-14 text-texto-2 leading-normal lg:mt-auto lg:pt-8 lg:text-sobre-marino-tenue">
          Mesa de ayuda del SGA: de lunes a viernes, de 08:00 a 17:00.
        </p>
      </aside>
    </div>
  )
}
