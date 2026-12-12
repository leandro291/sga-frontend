import { createFileRoute } from '@tanstack/react-router'
import { BandaVentana, BarraTitulo } from '@/components/banda-ventana'
import { Cargando, ErrorCarga, Vacio } from '@/components/estados'
import { rutaDe } from '@/features/barra-sga/utils/catalogo'
import { useCalificaciones } from '@/features/calificaciones/api/use-calificaciones'
import { Calificaciones } from '@/features/calificaciones/components/calificaciones'

function PaginaCalificaciones() {
  const { data, isPending, refetch } = useCalificaciones()
  const { periodo, curso } = Route.useSearch()
  const navigate = Route.useNavigate()

  if (isPending) return <Cargando />
  // Solo sin datos: si falla una relectura, la página sigue.
  if (!data)
    return (
      <ErrorCarga
        mensaje="No se pudieron cargar tus calificaciones."
        alReintentar={() => refetch()}
      />
    )

  // Sin `?periodo=` o con uno que no lleva, el actual o el primero (el más nuevo); lo mismo con el curso.
  const { periodos } = data
  const elegido =
    periodos.find((p) => p.periodo === periodo) ??
    periodos.find((p) => p.estado === 'en_curso') ??
    periodos[0]
  const elegida =
    elegido?.cursos.find((c) => c.codigo === curso) ?? elegido?.cursos[0]
  if (!elegido || !elegida)
    return (
      <>
        <BandaVentana
          carpeta="Gestión Educativa"
          titulo="Registro de Calificaciones"
        />
        <BarraTitulo titulo="Registro de Calificaciones" />
        <Vacio mensaje="No tienes cursos con calificaciones." />
      </>
    )

  return (
    <Calificaciones
      periodos={periodos}
      elegido={elegido}
      curso={elegida}
      // Cambiar de periodo o de curso no suma pasos a «Atrás».
      alElegirPeriodo={(p) =>
        navigate({ search: { periodo: p }, replace: true })
      }
      alElegirCurso={(c) =>
        navigate({
          search: { periodo: elegido.periodo, curso: c },
          replace: true,
        })
      }
      rutaCalificaciones={rutaDe('notas')}
      rutaAsistencia={rutaDe('asistencia')}
    />
  )
}

export const Route = createFileRoute('/_auth/calificaciones')({
  // Periodo y curso abiertos van en la URL: «Mis Cursos» enlaza a los suyos.
  validateSearch: (
    search: Record<string, unknown>,
  ): { periodo?: string; curso?: string } => ({
    periodo: typeof search.periodo === 'string' ? search.periodo : undefined,
    curso: typeof search.curso === 'string' ? search.curso : undefined,
  }),
  component: PaginaCalificaciones,
})
