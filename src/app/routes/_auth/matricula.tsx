import { createFileRoute } from '@tanstack/react-router'
import { BandaVentana, BarraTitulo } from '@/components/banda-ventana'
import { Cargando, ErrorCarga, Vacio } from '@/components/estados'
import { useYo } from '@/features/auth/api/use-yo'
import { useMatricula } from '@/features/matricula/api/use-matricula'
import { CabeceraMatricula } from '@/features/matricula/components/cabecera-matricula'
import { CursosHabilitados } from '@/features/matricula/components/cursos-habilitados'

function PaginaMatricula() {
  const { data: yo } = useYo()
  const { data, error, isPending, refetch } = useMatricula()

  if (isPending) return <Cargando />
  if (error)
    return error.cause === 404 ? (
      <Vacio mensaje="No hay matrícula abierta." />
    ) : (
      <ErrorCarga
        mensaje="No se pudo cargar la matrícula."
        alReintentar={() => refetch()}
      />
    )

  const titulo = `Matrícula · ${data.periodo}`
  const estado =
    data.estado === 'completado'
      ? ({ tono: 'exito', texto: 'Completada' } as const)
      : ({ tono: 'borrador', texto: 'Borrador' } as const)
  return (
    <>
      <BandaVentana
        carpeta="Gestión Educativa"
        titulo={`${titulo} - ${yo?.apellido_paterno} ${yo?.apellido_materno}`}
        estado={estado}
      />
      <BarraTitulo titulo={titulo} estado={estado} />
      <div className="flex flex-col gap-4 p-4 lg:gap-7 lg:px-8 lg:pt-7 lg:pb-12">
        <CabeceraMatricula matricula={data} />
        <CursosHabilitados matricula={data} />
      </div>
    </>
  )
}

export const Route = createFileRoute('/_auth/matricula')({
  component: PaginaMatricula,
})
