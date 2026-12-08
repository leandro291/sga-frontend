import { Link } from '@tanstack/react-router'
import { cn } from '@/lib/utils'
import type { Dialogo } from '../hooks/use-dialogo'
import { foco, Icono, TRAZOS } from './base'

// Celular (< lg): sin pestañas, buscador ni ayuda (decisión 9).
export function CabeceraMovil({
  menu,
  alertas,
  sinLeer,
  iniciales,
  nombre,
}: {
  menu: Dialogo
  alertas: Dialogo
  sinLeer: number
  iniciales: string
  nombre: string
}) {
  const control = 'flex size-11 flex-none items-center justify-center'
  return (
    <div className="flex h-14 items-center gap-2 border-borde border-b bg-superficie px-1 lg:hidden">
      <button
        type="button"
        aria-label="Menú Aplicación"
        aria-expanded={menu.abierto}
        aria-controls="sga-menu-movil"
        onClick={menu.abrir}
        className={cn(foco, control, 'rounded-md text-marino')}
      >
        <Icono d={TRAZOS.aplicacion} tamano={24} />
      </button>
      <Link
        to="/"
        className={cn(
          foco,
          'flex h-11 min-w-11 items-center rounded-md px-2 font-bold text-18 text-marino tracking-tight',
        )}
      >
        SGA
      </Link>
      <span className="flex-1" />
      <button
        type="button"
        aria-label={`Alertas, ${sinLeer} sin leer`}
        aria-expanded={alertas.abierto}
        aria-controls="sga-alertas"
        onClick={alertas.abrir}
        className={cn(foco, control, 'relative rounded-md text-marino-2')}
      >
        <Icono d={TRAZOS.campana} tamano={24} />
        {sinLeer > 0 && (
          <span
            aria-hidden="true"
            className="absolute top-1 right-0.5 h-5 min-w-5 rounded-full bg-marino px-1 text-center font-bold text-13 text-fondo leading-5"
          >
            {sinLeer}
          </span>
        )}
      </button>
      <button
        type="button"
        aria-label={`Perfil: ${nombre}`}
        aria-expanded={menu.abierto}
        aria-controls="sga-menu-movil"
        onClick={menu.abrir}
        className={cn(foco, control, 'rounded-full')}
      >
        <span className="flex size-9 items-center justify-center rounded-full bg-accion-suave font-bold text-13 text-marino-2">
          {iniciales}
        </span>
      </button>
    </div>
  )
}
