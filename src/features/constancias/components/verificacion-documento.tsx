import type { ReactNode } from 'react'
import { Cargando, ErrorCarga } from '@/components/estados'
import { cn } from '@/lib/utils'
import { useVerificacion } from '../api/use-verificacion'

// Hora de Lima fija: el celular que escanea puede estar en otra zona. Dos
// formatos porque `es-PE` junta día y hora con «a las».
const ZONA = { timeZone: 'America/Lima' } as const
const DIA = new Intl.DateTimeFormat('es-PE', { ...ZONA, dateStyle: 'long' })
const HORA = new Intl.DateTimeFormat('es-PE', {
  ...ZONA,
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})
const fecha = (iso: string) => {
  const d = new Date(iso)
  return `${DIA.format(d)}, ${HORA.format(d)}`
}

// Mismo círculo con icono que `Aviso`.
function Sello({ valido }: { valido: boolean }) {
  return (
    <span
      className={cn(
        'flex size-7 flex-none items-center justify-center rounded-full',
        valido ? 'bg-exito-suave text-exito' : 'bg-peligro-suave text-peligro',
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
        <path d={valido ? 'M5 12.5l4.5 4.5L19 7.5' : 'M6 6l12 12M18 6L6 18'} />
      </svg>
    </span>
  )
}

function Dato({ nombre, children }: { nombre: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-16 text-texto-2">{nombre}</dt>
      <dd className="break-all font-semibold text-17">{children}</dd>
    </div>
  )
}

function Resultado({ codigo }: { codigo: string }) {
  const { data, error, isPending, refetch } = useVerificacion(codigo)
  if (isPending) return <Cargando enTarjeta />
  if (error?.cause === 404)
    return (
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <Sello valido={false} />
          <h2 className="font-bold text-17 text-peligro">
            Documento no válido
          </h2>
        </div>
        <p className="text-16 text-texto-2">
          No existe un documento con ese código. Revisa que el QR o el código
          estén completos.
        </p>
      </div>
    )
  if (!data)
    return (
      <ErrorCarga
        enTarjeta
        mensaje="No se pudo verificar el documento. Inténtalo de nuevo."
        alReintentar={() => refetch()}
      />
    )
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <Sello valido />
        <h2 className="font-bold text-17 text-exito">Documento válido</h2>
      </div>
      <dl className="flex flex-col gap-3">
        <Dato nombre="Documento">Constancia de matrícula</Dato>
        <Dato nombre="Titular">{data.titular}</Dato>
        <Dato nombre="Emitido">{fecha(data.emitido_en)}</Dato>
        <Dato nombre="Código">{codigo}</Dato>
      </dl>
    </div>
  )
}

/** Página pública del QR: dice si el documento existe, de quién es y cuándo se emitió. */
export function VerificacionDocumento({ codigo }: { codigo: string }) {
  return (
    <div className="flex w-full max-w-md flex-col gap-4 rounded-lg border border-borde bg-superficie p-4 lg:p-8">
      <title>Verificación de documento · SGA</title>
      <meta name="robots" content="noindex" />
      <div className="flex flex-col gap-1">
        <p className="font-bold text-17 text-marino">SGA</p>
        <h1 className="font-bold text-22 text-marino">
          Verificación de documento
        </h1>
      </div>
      <div aria-live="polite">
        <Resultado codigo={codigo} />
      </div>
    </div>
  )
}
