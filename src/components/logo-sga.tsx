import { cn } from '@/lib/utils'

// Trazados del kit «Baluarte» (símbolo): la muralla es la misma y el negativo
// abre un poco más el hueco del patio. Sus colores son de marca, no del tema.
const MURALLA =
  'M98.9 63.2L88.9 49.4L128.0 11.0L167.1 49.4L157.1 63.2L188.3 85.8L198.3 72.0L246.9 97.4L222.4 146.4L206.3 141.2L194.4 177.8L210.5 183.1L201.5 237.1L147.3 229.0L147.3 212.0L108.7 212.0L108.7 229.0L54.5 237.1L45.5 183.1L61.6 177.8L49.7 141.2L33.6 146.4L9.1 97.4L57.7 72.0L67.7 85.8Z'
const HUECO = 'M128.0 80.0L181.3 118.7L160.9 181.3L95.1 181.3L74.7 118.7Z'
const HUECO_NEGATIVO =
  'M128.0 78.0L183.2 118.1L162.1 182.9L93.9 182.9L72.8 118.1Z'
const PATIO = 'M128.0 104.0L158.4 126.1L146.8 161.9L109.2 161.9L97.6 126.1Z'

/**
 * El símbolo y «SGA» sobre «UNAC»; el contenedor pone la separación entre las dos.
 * `sobreMarino` es el de la pantalla de ingreso: claro y más grande.
 */
export function LogoSga({ sobreMarino = false }: { sobreMarino?: boolean }) {
  return (
    <>
      <svg
        aria-hidden="true"
        viewBox="0 0 256 256"
        className={cn(
          'flex-none',
          sobreMarino
            ? 'size-14 fill-fondo lg:size-16'
            : 'size-11 fill-[#0064ae]',
        )}
      >
        <path
          fillRule="evenodd"
          d={MURALLA + (sobreMarino ? HUECO_NEGATIVO : HUECO)}
        />
        <path className="fill-[#ffca00]" d={PATIO} />
      </svg>
      <span
        className={cn(
          'flex flex-col text-left font-bold leading-none',
          sobreMarino ? 'text-fondo' : 'text-[#0064ae]',
        )}
      >
        <span className="text-28">SGA</span>{' '}
        <span className={cn('text-13', !sobreMarino && 'text-[#108dcd]')}>
          UNAC
        </span>
      </span>
    </>
  )
}
