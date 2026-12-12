import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { Cargando, ErrorCarga, Vacio } from '@/components/estados'
import { useYo } from '@/features/auth/api/use-yo'
import { nombreCompleto } from '@/features/barra-sga/utils/catalogo'
import { RegistroAsistencia } from '@/features/registro-asistencia/components/registro-asistencia'
import { useSecciones } from '@/features/secciones-alumnos/api/use-secciones'
import { SelectorSeccion } from '@/features/secciones-alumnos/components/selector-seccion'

function PaginaAsistencia() {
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
    // `key`: la sesión elegida y el borrador son de cada sección.
    <RegistroAsistencia
      key={elegida.id}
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

export const Route = createFileRoute('/_auth/asistencia')({
  // La sección con la que abre va en la URL: el horario del docente enlaza a la suya.
  validateSearch: (search: Record<string, unknown>): { seccion?: number } => ({
    seccion: typeof search.seccion === 'number' ? search.seccion : undefined,
  }),
  component: PaginaAsistencia,
})
