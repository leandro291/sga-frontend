import { Anuncios } from '@/components/anuncios'
import { ClasesDeHoy } from '@/components/clases-de-hoy'
import { Cargando, ErrorCarga } from '@/components/estados'
import { textoDia } from '@/utils/fecha'
import { useInicioDocente } from '../api/use-inicio-docente'
import { ANUNCIOS } from '../utils/contenido'
import { CalendarioAcademico } from './calendario-academico'
import { ClaseDeAhora } from './clase-de-ahora'
import { MisSecciones, type RutasDocente } from './mis-secciones'
import { NotasUnidad4 } from './notas-unidad-4'
import { TomarAsistencia } from './tomar-asistencia'

/**
 * Portada del docente. Escritorio: dos columnas (anuncios y secciones | clases y
 * calendario). Celular: una (clase de ahora, anuncios, notas de la U4 y calendario).
 * El DOM sigue el orden de las dos, así que el Tab va como se ve: lo que es de un
 * solo ancho se oculta con `max-lg:hidden` o `lg:hidden` (no se reordena con CSS).
 * `rutas` son las pantallas que ya existen (las arma `app/routes/_auth/index.tsx`).
 */
export function EspacioDocente({ rutas }: { rutas: RutasDocente }) {
  const { data, error, isPending, refetch } = useInicioDocente()
  return (
    <div className="flex flex-col gap-3.5 px-3 pt-4 pb-6 lg:gap-7 lg:px-9.5 lg:pt-8 lg:pb-12">
      <div className="flex flex-col gap-0.5 px-1 lg:gap-1.5 lg:px-0">
        <h1 className="font-bold text-22 text-marino lg:text-28">
          Espacio de trabajo
        </h1>
        {data && (
          <p className="text-14 text-texto-2 first-letter:uppercase lg:text-15">
            {textoDia(data.fecha)}
            {data.periodo && ` · Periodo ${data.periodo}`}
            {data.periodo && (
              <span className="max-lg:hidden">
                {' '}
                · {data.secciones.length}{' '}
                {data.secciones.length === 1 ? 'sección' : 'secciones'}
              </span>
            )}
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
        <div className="flex flex-col gap-3.5 lg:flex-row lg:flex-wrap lg:items-start lg:gap-7">
          <ClaseDeAhora
            clases={data.clases}
            secciones={data.secciones}
            ruta={rutas.asistencia}
            className="lg:hidden"
          />
          <div className="flex min-w-0 flex-col gap-3.5 max-lg:contents lg:flex-[2_1_35rem] lg:gap-7">
            <Anuncios diapositivas={ANUNCIOS} />
            <MisSecciones
              periodo={data.periodo}
              secciones={data.secciones}
              rutas={rutas}
              className="max-lg:hidden"
            />
            <NotasUnidad4
              secciones={data.secciones}
              rutas={rutas}
              className="lg:hidden"
            />
          </div>
          <div className="flex min-w-0 flex-col gap-3.5 max-lg:contents lg:flex-[1_1_20rem] lg:gap-7">
            <ClasesDeHoy
              fecha={data.fecha}
              hora={data.hora}
              clases={data.clases}
              pie={
                <TomarAsistencia clases={data.clases} ruta={rutas.asistencia} />
              }
              className="max-lg:hidden"
            />
            <CalendarioAcademico eventos={data.calendario} />
          </div>
        </div>
      )}
    </div>
  )
}
