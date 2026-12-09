import { createFileRoute } from '@tanstack/react-router'
import { BandaVentana, BarraTitulo } from '@/components/banda-ventana'
import { Cargando, ErrorCarga, Vacio } from '@/components/estados'
import { useYo } from '@/features/auth/api/use-yo'
import { nombreCompleto } from '@/features/barra-sga/utils/catalogo'
import { useInicio } from '@/features/espacio-estudiante/api/use-inicio'
import { ProgramacionHoraria } from '@/features/horarios/components/programacion-horaria'
import { useCursos } from '@/features/mis-cursos/api/use-cursos'

// Botón sobre la banda marino (solo escritorio).
const BOTON_BANDA =
  'h-11 cursor-pointer rounded-lg border border-sobre-marino-tenue px-4.5 font-semibold text-15 text-fondo hover:bg-fondo/10 focus-visible:outline-2 focus-visible:outline-fondo focus-visible:outline-offset-2'

// Los cursos salen de «Mis Cursos»; la fecha y la hora para «Ahora», de la portada.
function PaginaHorario() {
  const { data: yo } = useYo()
  const cursos = useCursos()
  const inicio = useInicio()

  if (cursos.isPending || inicio.isPending) return <Cargando />
  if (cursos.error || inicio.error)
    return (
      <ErrorCarga
        mensaje="No se pudo cargar tu horario."
        alReintentar={() => {
          cursos.refetch()
          inicio.refetch()
        }}
      />
    )

  const periodo = cursos.data.periodos.find((p) => p.estado === 'en_curso')
  if (!periodo?.cursos.some((c) => c.horario.length))
    return <Vacio mensaje="No tienes clases en este periodo." />

  return (
    <>
      <div className="print:hidden">
        <BandaVentana
          carpeta="Gestión Educativa"
          titulo={`Programación Horaria · ${periodo.codigo}`}
        >
          <button
            type="button"
            onClick={() => window.print()}
            className={BOTON_BANDA}
          >
            Imprimir
          </button>
        </BandaVentana>
        <BarraTitulo titulo="Programación Horaria" derecha={periodo.codigo} />
      </div>
      <ProgramacionHoraria
        periodo={periodo.codigo}
        alumno={yo && nombreCompleto(yo)}
        cursos={periodo.cursos}
        fecha={inicio.data.fecha}
        hora={inicio.data.hora}
      />
    </>
  )
}

export const Route = createFileRoute('/_auth/horario')({
  component: PaginaHorario,
})
