import type { components } from '@/lib/api/schema'
import { cn } from '@/lib/utils'
import { textoPlazo } from '@/utils/fecha'
import { DERECHO_MATRICULA, soles } from '@/utils/moneda'

type Matricula = components['schemas']['Matricula']

// La deuda es estática (SYSTEM-DESIGN §1): el monto es fijo (`DERECHO_MATRICULA`).
const DEUDA = {
  si: {
    clase: 'text-peligro',
    icono: 'M6 6l12 12M18 6L6 18',
    texto: `No · ${soles(DERECHO_MATRICULA)}`,
  },
  no: { clase: 'text-exito', icono: 'M5 12.5l4.5 4.5L19 7.5', texto: 'Sí' },
}

/** Datos de la matrícula: los 6 en escritorio, en una fila; N.º, tipo y plan en el celular. */
export function CabeceraMatricula({ matricula }: { matricula: Matricula }) {
  const numero = matricula.numero ?? '—'
  const deuda = DEUDA[matricula.deuda_pendiente ? 'si' : 'no']
  return (
    <>
      <section
        aria-label="Cabecera de la matrícula"
        className="rounded-lg border border-borde bg-superficie px-7 py-5.5 max-lg:hidden"
      >
        <dl className="flex flex-wrap justify-between gap-x-8 gap-y-4.5">
          <Dato etiqueta="N.º de matrícula" numerico>
            {numero}
          </Dato>
          <Dato etiqueta="Calendario">{matricula.periodo}</Dato>
          <Dato etiqueta="Tipo de matrícula">Regular</Dato>
          <Dato etiqueta="Plazo" numerico>
            {textoPlazo(matricula.plazo_inicio, matricula.plazo_fin)}
          </Dato>
          <Dato etiqueta="Plan académico">{matricula.plan}</Dato>
          <div className="flex flex-col gap-0.5">
            <dt className="text-13 text-texto-2">Deudas pagadas</dt>
            <dd
              className={cn(
                'flex items-center gap-2 font-semibold text-15',
                deuda.clase,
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
                <path d={deuda.icono} />
              </svg>
              {deuda.texto}
            </dd>
          </div>
        </dl>
      </section>
      <section
        aria-label="Cabecera de la matrícula"
        className="rounded-lg border border-borde bg-superficie p-4 lg:hidden"
      >
        <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
          <Dato etiqueta="N.º de matrícula" numerico movil>
            {numero}
          </Dato>
          <Dato etiqueta="Tipo" movil>
            Regular
          </Dato>
          <Dato etiqueta="Plan académico" movil ancho>
            {matricula.plan}
          </Dato>
        </dl>
      </section>
    </>
  )
}

function Dato({
  etiqueta,
  numerico,
  movil,
  ancho,
  children,
}: {
  etiqueta: string
  numerico?: boolean
  movil?: boolean
  ancho?: boolean
  children: string
}) {
  return (
    <div
      className={cn(
        'flex flex-col',
        movil ? 'gap-1' : 'gap-0.5',
        ancho && 'col-span-full',
      )}
    >
      <dt className={cn('text-texto-2', movil ? 'text-14' : 'text-13')}>
        {etiqueta}
      </dt>
      <dd
        className={cn(
          'text-15',
          movil ? 'font-semibold' : 'font-medium',
          numerico && 'tabular-nums',
        )}
      >
        {children}
      </dd>
    </div>
  )
}
