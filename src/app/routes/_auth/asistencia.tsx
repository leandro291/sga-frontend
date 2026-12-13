import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { Cargando, ErrorCarga, Vacio } from '@/components/estados'
import { useAsistenciaEstudiante } from '@/features/asistencia/api/use-asistencia'
import { AsistenciaEstudiante } from '@/features/asistencia/components/asistencia-estudiante'
import { useYo } from '@/features/auth/api/use-yo'
import {
  nombreCompleto,
  rolDe,
  rutaDe,
} from '@/features/barra-sga/utils/catalogo'
import { RegistroAsistencia } from '@/features/registro-asistencia/components/registro-asistencia'
import { useSecciones } from '@/features/secciones-alumnos/api/use-secciones'
import { SelectorSeccion } from '@/features/secciones-alumnos/components/selector-seccion'

function PaginaDocente() {
  const { data, isPending, refetch } = useSecciones()
  const { data: yo } = useYo()
  // Abre en la sección de `?seccion=`; sin ella o con una ajena, en la primera.
  const [id, setId] = useState(Route.useSearch().seccion)

  if (isPending) return <Cargando />
  // Solo sin datos: si falla una relectura, no se pierde el borrador.
  if (!data)
    return (
      <ErrorCarga
        mensaje="No se pudieron cargar tus secciones."
        alReintentar={() => refetch()}
      />
    )
  const elegida = data.secciones.find((s) => s.id === id) ?? data.secciones[0]
  if (!data.periodo || !elegida)
    return <Vacio mensaje="No tienes secciones en este periodo." />

  return (
    <RegistroAsistencia
      seccion={elegida}
      periodo={data.periodo.codigo}
      docente={yo && nombreCompleto(yo)}
      selector={
        <SelectorSeccion
          secciones={data.secciones}
          elegida={elegida.id}
          alElegir={setId}
        />
      }
    />
  )
}

function PaginaEstudiante() {
  const { data, isPending, refetch } = useAsistenciaEstudiante()
  const { data: yo } = useYo()
  const { curso } = Route.useSearch()
  const navigate = Route.useNavigate()

  if (isPending) return <Cargando />
  // Solo sin datos: si falla una relectura, la página sigue.
  if (!data)
    return (
      <ErrorCarga
        mensaje="No se pudo cargar tu asistencia."
        alReintentar={() => refetch()}
      />
    )

  return (
    <AsistenciaEstudiante
      datos={data}
      alumno={yo && nombreCompleto(yo)}
      elegida={curso}
      // Cambiar de curso no suma pasos a «Atrás».
      alElegir={(codigo) =>
        navigate({ search: { curso: codigo }, replace: true })
      }
      rutaCalificaciones={rutaDe('notas')}
      rutaAsistencia={rutaDe('asistencia')}
    />
  )
}

// Cada rol pide solo su endpoint (el otro daría 403); `PuertaAcceso` ya cargó `yo`.
function PaginaAsistencia() {
  const { data } = useYo()
  return data && rolDe(data.roles) === 'docente' ? (
    <PaginaDocente />
  ) : (
    <PaginaEstudiante />
  )
}

export const Route = createFileRoute('/_auth/asistencia')({
  // Lo que abre va en la URL: la sección (docente) o el curso (estudiante); el
  // horario y «Mis Cursos» enlazan a la suya.
  validateSearch: (
    search: Record<string, unknown>,
  ): { seccion?: number; curso?: string } => ({
    seccion: typeof search.seccion === 'number' ? search.seccion : undefined,
    curso: typeof search.curso === 'string' ? search.curso : undefined,
  }),
  component: PaginaAsistencia,
})
