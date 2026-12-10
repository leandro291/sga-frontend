import { Anuncios } from '@/components/anuncios'
import { ClasesDeHoy } from '@/components/clases-de-hoy'
import { Cargando, ErrorCarga } from '@/components/estados'
import { textoDia } from '@/utils/fecha'
import { useInicioDocente } from '../api/use-inicio-docente'
import { ANUNCIOS } from '../utils/contenido'
import { CalendarioAcademico } from './calendario-academico'
import { MisSecciones, type RutasDocente } from './mis-secciones'
import { TomarAsistencia } from './tomar-asistencia'

/**
 * Portada del docente. Escritorio: dos columnas (anuncios y secciones | clases y
 * calendario). Celular: una, en el orden de `max-lg:order-*` (las columnas son
 * `contents`): clases, secciones, calendario, anuncios. Ojo: el Tab sigue el orden
 * de escritorio. Propuesta: el lienzo del docente está por confirmar.
 * `rutas` son las pantallas que ya existen (las arma `app/routes/_auth/index.tsx`).
 */
export function EspacioDocente({ rutas }: { rutas: RutasDocente }) {
  const { data, error, isPending, refetch } = useInicioDocente()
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
            <Anuncios diapositivas={ANUNCIOS} className="max-lg:order-4" />
            <MisSecciones
              secciones={data.secciones}
              rutas={rutas}
              className="max-lg:order-2"
            />
          </div>
          <div className="flex min-w-0 flex-col gap-8 max-lg:contents lg:flex-[1_1_20rem]">
            <ClasesDeHoy
              fecha={data.fecha}
              hora={data.hora}
              clases={data.clases}
              pie={
                <TomarAsistencia clases={data.clases} ruta={rutas.asistencia} />
              }
              className="max-lg:order-1"
            />
            <CalendarioAcademico
              eventos={data.calendario}
              className="max-lg:order-3"
            />
          </div>
        </div>
      )}
    </div>
  )
}
