import { Link } from '@tanstack/react-router'
import type { ComponentProps } from 'react'
import { Anuncios } from '@/components/anuncios'
import { ClasesDeHoy, PIE_ENLACE } from '@/components/clases-de-hoy'
import { Cargando, ErrorCarga } from '@/components/estados'
import { textoDia } from '@/utils/fecha'
import { useInicio } from '../api/use-inicio'
import { ANUNCIOS } from '../utils/contenido'
import { AccesosDirectos } from './accesos-directos'
import { MiMatricula } from './mi-matricula'
import { UltimoTramite } from './ultimo-tramite'

/**
 * Portada del estudiante. Escritorio: dos columnas (anuncios y accesos | clases,
 * matrícula y trámite). Celular: una, en el orden de `max-lg:order-*` (las
 * columnas son `contents`). Ojo: el Tab sigue el orden de escritorio.
 */
export function EspacioEstudiante({
  imprimir,
}: Pick<ComponentProps<typeof MiMatricula>, 'imprimir'>) {
  const { data, error, isPending, refetch } = useInicio()
  return (
    <div className="flex flex-col gap-4 p-4 pb-6 lg:gap-8 lg:p-8">
      <div className="flex flex-col gap-1 lg:gap-2">
        <h1 className="font-bold text-28 text-marino">Espacio de trabajo</h1>
        {data && (
          <p className="text-14 text-texto-2 first-letter:uppercase lg:text-15">
            {textoDia(data.fecha)}
            {data.periodo && ` · Periodo ${data.periodo}`}
          </p>
        )}
      </div>
      {isPending && <Cargando />}
      {error && (
        <ErrorCarga
          mensaje="No se pudo cargar tu espacio de trabajo."
          alReintentar={() => refetch()}
        />
      )}
      {data && (
        <div className="flex flex-col gap-4 lg:flex-row lg:flex-wrap lg:items-start lg:gap-8">
          <div className="flex min-w-0 flex-col gap-8 max-lg:contents lg:flex-[2_1_35rem]">
            <Anuncios diapositivas={ANUNCIOS} className="max-lg:order-2" />
            <AccesosDirectos className="max-lg:order-5" />
          </div>
          <div className="flex min-w-0 flex-col gap-8 max-lg:contents lg:flex-[1_1_20rem]">
            <ClasesDeHoy
              fecha={data.fecha}
              hora={data.hora}
              clases={data.clases}
              pie={
                <Link to="/horario" className={PIE_ENLACE}>
                  Ver programación horaria
                </Link>
              }
              className="max-lg:order-1"
            />
            <MiMatricula
              periodo={data.periodo}
              matricula={data.matricula}
              deudaPendiente={data.deuda_pendiente}
              siguiente={data.siguiente}
              imprimir={imprimir}
              className="max-lg:order-3"
            />
            <UltimoTramite className="max-lg:order-4" />
          </div>
        </div>
      )}
    </div>
  )
}
