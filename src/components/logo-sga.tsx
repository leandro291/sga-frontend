import { cn } from '@/lib/utils'

/**
 * La cuadrícula y «SGA»; el contenedor pone la separación entre las dos.
 * `sobreMarino` es el de la pantalla de ingreso: claro y más grande.
 */
export function LogoSga({ sobreMarino = false }: { sobreMarino?: boolean }) {
  return (
    <>
      <span
        aria-hidden="true"
        className={cn(
          'grid grid-cols-3 gap-0.5',
          sobreMarino && 'gap-1 lg:gap-0.75',
        )}
      >
        {[...'mmmmmrccc'].map((t, i) => (
          <span
            // biome-ignore lint/suspicious/noArrayIndexKey: cuadrícula fija.
            key={i}
            className={cn(
              'size-1.5 rounded-xs',
              sobreMarino && 'size-2 lg:size-2.5',
              t === 'm' && (sobreMarino ? 'bg-fondo' : 'bg-marino'),
              t === 'r' && 'bg-resalte',
              t === 'c' && 'border',
              t === 'c' &&
                (sobreMarino
                  ? 'border-sobre-marino-tenue'
                  : 'border-borde-campo'),
            )}
          />
        ))}
      </span>
      <span
        className={cn(
          'font-bold text-20 tracking-tight',
          sobreMarino && 'lg:text-28',
        )}
      >
        SGA
      </span>
    </>
  )
}
