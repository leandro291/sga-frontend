import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import {
  BandaVentana,
  BarraTitulo,
  EnlaceBanda,
} from '@/components/banda-ventana'
import { Cargando, ErrorCarga, Vacio } from '@/components/estados'
import { useCursos } from '@/features/mis-cursos/api/use-cursos'
import { MisCursos } from '@/features/mis-cursos/components/mis-cursos'

function PaginaCursos() {
  const { data, error, isPending, refetch } = useCursos()
  const [codigo, setCodigo] = useState<string>()

  if (isPending) return <Cargando />
  if (error)
    return (
      <ErrorCarga
        mensaje="No se pudieron cargar tus cursos."
        alReintentar={() => refetch()}
      />
    )

  // Al abrir, el periodo en curso; si no hay, el primero (el más nuevo).
  const { periodos } = data
  const elegido =
    periodos.find((p) => p.codigo === codigo) ??
    periodos.find((p) => p.estado === 'en_curso') ??
    periodos[0]
  if (!elegido) return <Vacio mensaje="Aún no tienes cursos matriculados." />

  return (
    <>
      <BandaVentana
        carpeta="Gestión Educativa"
        titulo="Mis Cursos"
        contexto={elegido.codigo}
      >
        <EnlaceBanda to="/material">Sílabo y material</EnlaceBanda>
      </BandaVentana>
      <BarraTitulo titulo="Mis Cursos" derecha={elegido.codigo} />
      <div className="lg:px-8 lg:pt-7 lg:pb-12">
        <MisCursos periodos={periodos} elegido={elegido} alElegir={setCodigo} />
      </div>
    </>
  )
}

export const Route = createFileRoute('/_auth/cursos')({
  component: PaginaCursos,
})
