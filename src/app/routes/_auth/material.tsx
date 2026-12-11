import { createFileRoute } from '@tanstack/react-router'
import { BandaVentana, BarraTitulo } from '@/components/banda-ventana'
import { Cargando, ErrorCarga, Vacio } from '@/components/estados'
import { useMaterialEstudiante } from '@/features/material-clase/api/use-material-estudiante'
import { MaterialSemanas } from '@/features/material-clase/components/material-semanas'
import { SelectorSeccion } from '@/features/material-clase/components/selector-seccion'

function PaginaMaterial() {
  const { data, isPending, refetch } = useMaterialEstudiante()
  const { curso } = Route.useSearch()
  const navigate = Route.useNavigate()

  if (isPending) return <Cargando />
  // Solo sin datos: si falla una relectura, la página sigue.
  if (!data)
    return (
      <ErrorCarga
        mensaje="No se pudo cargar el material."
        alReintentar={() => refetch()}
      />
    )

  // Sin `?curso=` o con uno que no lleva, el primero. Hay una sección por curso.
  const elegida =
    data.secciones.find((s) => s.curso_codigo === curso) ?? data.secciones[0]

  return (
    <>
      <BandaVentana carpeta="Gestión Educativa" titulo="Sílabo y material" />
      <BarraTitulo titulo="Sílabo y material" derecha={data.periodo?.codigo} />
      {elegida ? (
        <div className="flex flex-col lg:gap-6 lg:px-8 lg:pt-6 lg:pb-12">
          <SelectorSeccion
            secciones={data.secciones}
            elegida={elegida.id}
            alElegir={(id) =>
              navigate({
                search: {
                  curso: data.secciones.find((s) => s.id === id)?.curso_codigo,
                },
                // Cambiar de curso no suma pasos a «Atrás».
                replace: true,
              })
            }
          />
          <div className="max-lg:p-4">
            {/* `key`: filtros y unidades abiertas son de cada curso. */}
            <MaterialSemanas
              key={elegida.id}
              seccion={elegida}
              semanaActual={data.semana_actual}
              docente={elegida.docente}
            />
          </div>
        </div>
      ) : (
        <Vacio mensaje="No tienes cursos matriculados en este periodo." />
      )}
    </>
  )
}

export const Route = createFileRoute('/_auth/material')({
  // El curso abierto va en la URL: «Mis Cursos» y el horario enlazan al suyo.
  validateSearch: (search: Record<string, unknown>): { curso?: string } => ({
    curso: typeof search.curso === 'string' ? search.curso : undefined,
  }),
  component: PaginaMaterial,
})
