import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { ChipEstado } from '@/components/chip-estado'
import { Tarjeta } from '@/components/tarjeta'
import type { components } from '@/lib/api/schema'
import { cn } from '@/lib/utils'
import { foco } from '@/utils/estilos'
import { textoPlazo } from '@/utils/fecha'
import { DERECHO_MATRICULA, soles } from '@/utils/moneda'

type Inicio = components['schemas']['InicioEstudiante']

const CHECK = 'M5 12.5l4.5 4.5L19 7.5'
const EQUIS = 'M6 6l12 12M18 6L6 18'

/**
 * La matrícula del periodo en curso y el enlace a la del siguiente; la deuda es una sola línea (3.5 trae el detalle).
 * `imprimir` pinta el botón de la constancia (lo pone `app/routes`: una feature no importa de otra) y se llama solo
 * con la matrícula completada.
 */
export function MiMatricula({
  periodo,
  matricula,
  deudaPendiente,
  siguiente,
  imprimir,
  className,
}: Pick<Inicio, 'periodo' | 'matricula' | 'siguiente'> & {
  deudaPendiente: boolean
  imprimir: (constancia: { periodo: string; numero: string }) => ReactNode
  className?: string
}) {
  const completada = matricula?.estado === 'completado'
  return (
    <Tarjeta
      id="w-mat"
      titulo={periodo ? `Mi matrícula ${periodo}` : 'Mi matrícula'}
      className={className}
      extra={
        matricula && (
          <ChipEstado tono={completada ? 'exito' : 'borrador'}>
            {completada ? 'Completado' : 'Borrador'}
          </ChipEstado>
        )
      }
    >
      <div className="flex flex-col lg:gap-4 lg:p-6">
        {matricula ? (
          <dl className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-6 gap-y-2 p-4 text-15 lg:gap-y-3 lg:p-0">
            <Fila etiqueta="Cursos">
              {matricula.cursos} {completada ? 'matriculados' : 'elegidos'} ·
              Regular
            </Fila>
            <Fila etiqueta="N.º" numerico>
              {matricula.numero}
            </Fila>
            <Fila etiqueta="Plan" className="max-lg:hidden">
              {matricula.plan}
            </Fila>
            <Fila etiqueta="Deudas">
              <span
                className={cn(
                  'inline-flex items-center gap-2',
                  deudaPendiente ? 'text-peligro' : 'text-exito',
                )}
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.25"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d={deudaPendiente ? EQUIS : CHECK} />
                </svg>
                {deudaPendiente ? 'Pendiente' : 'Al día'}
              </span>
            </Fila>
          </dl>
        ) : deudaPendiente ? (
          <p className="p-4 text-15 lg:p-0">
            <span className="text-peligro">
              Tienes pendiente el derecho de matrícula (
              {soles(DERECHO_MATRICULA)}). Págalo para matricularte
              {siguiente && ` en ${siguiente.periodo}`}.
            </span>{' '}
            <Link
              to="/deudas"
              className={cn(
                'font-semibold text-accion hover:text-marino-2',
                foco,
              )}
            >
              Ir a Deudas y pagos
            </Link>
          </p>
        ) : (
          <p className="p-4 text-15 text-texto-2 lg:p-0">
            No tienes matrícula en este periodo.
          </p>
        )}
        {(siguiente || (completada && periodo)) && (
          <div className="flex flex-col lg:flex-row lg:flex-wrap lg:gap-6">
            {siguiente && (
              <Link
                to="/matricula"
                className={cn(
                  'flex min-h-11 items-center justify-between gap-2 font-semibold text-15 text-accion hover:text-marino-2 max-lg:min-h-14 max-lg:border-atenuado max-lg:border-t max-lg:px-4',
                  foco,
                )}
              >
                <span className="flex flex-col">
                  {siguiente.estado === 'completado' ? 'Ver' : 'Preparar'}{' '}
                  matrícula {siguiente.periodo}
                  <span className="font-normal text-14 text-texto-2 lg:hidden">
                    Del{' '}
                    {textoPlazo(siguiente.plazo_inicio, siguiente.plazo_fin)}
                  </span>
                </span>
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  className="lg:hidden"
                >
                  <path d="M9 6l6 6-6 6" />
                </svg>
              </Link>
            )}
            {completada &&
              periodo &&
              matricula &&
              imprimir({ periodo, numero: matricula.numero })}
          </div>
        )}
      </div>
    </Tarjeta>
  )
}

function Fila({
  etiqueta,
  numerico,
  className,
  children,
}: {
  etiqueta: string
  numerico?: boolean
  className?: string
  children: ReactNode
}) {
  return (
    <>
      <dt className={cn('text-texto-2', className)}>{etiqueta}</dt>
      <dd className={cn('font-medium', numerico && 'tabular-nums', className)}>
        {children}
      </dd>
    </>
  )
}
