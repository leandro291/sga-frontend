import { cn } from '@/lib/utils'

const TONOS = {
  exito: {
    fondo: 'bg-exito-suave text-exito',
    trazo: 'M5 12.5l4.5 4.5L19 7.5',
  },
  peligro: {
    fondo: 'bg-peligro-suave text-peligro',
    trazo: 'M6 6l12 12M18 6L6 18',
  },
}

export type Tono = keyof typeof TONOS

/** Círculo con ✓ (éxito) o ✕ (peligro); el tamaño lo pone quien lo usa en `className`. */
export function IconoTono({
  tono,
  className,
}: {
  tono: Tono
  className: string
}) {
  const t = TONOS[tono]
  return (
    <span
      className={cn(
        'flex flex-none items-center justify-center rounded-full',
        t.fondo,
        className,
      )}
    >
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d={t.trazo} />
      </svg>
    </span>
  )
}
