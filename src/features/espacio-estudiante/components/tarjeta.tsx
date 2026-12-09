import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/lib/utils'

/** Tarjeta de la portada: cabecera con el título (`h2`) y, a la derecha, un dato o un chip. */
export function Tarjeta({
  id,
  titulo,
  extra,
  className,
  children,
  ...resto
}: Omit<ComponentProps<'section'>, 'title'> & {
  id: string
  titulo: string
  extra?: ReactNode
}) {
  return (
    <section
      aria-labelledby={id}
      className={cn(
        'overflow-hidden rounded-lg border border-borde bg-superficie',
        className,
      )}
      {...resto}
    >
      <div className="flex min-h-11 items-center justify-between gap-4 border-borde border-b px-4 py-2 lg:min-h-13 lg:px-8">
        <h2 id={id} className="font-semibold text-16 text-marino">
          {titulo}
        </h2>
        {extra}
      </div>
      {children}
    </section>
  )
}
