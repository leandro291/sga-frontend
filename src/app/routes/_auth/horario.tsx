import { createFileRoute } from '@tanstack/react-router'
import { Aviso, Avisos } from '@/components/aviso'
import { BandaVentana, BarraTitulo } from '@/components/banda-ventana'
import { Cargando, ErrorCarga, Vacio } from '@/components/estados'
import { useYo } from '@/features/auth/api/use-yo'
import {
  nombreCompleto,
  rolDe,
  rutaDe,
} from '@/features/barra-sga/utils/catalogo'
import { useInicioDocente } from '@/features/espacio-docente/api/use-inicio-docente'
import { useInicio } from '@/features/espacio-estudiante/api/use-inicio'
import { useExcelHorario } from '@/features/horarios/api/use-excel-horario'
import { ProgramacionDocente } from '@/features/horarios/components/programacion-docente'
import { ProgramacionHoraria } from '@/features/horarios/components/programacion-horaria'
import { useCursos } from '@/features/mis-cursos/api/use-cursos'
import { useSecciones } from '@/features/secciones-alumnos/api/use-secciones'

// Botón sobre la banda marino (solo escritorio).
const BOTON_BANDA =
  'h-11 cursor-pointer rounded-lg border border-sobre-marino-tenue px-4.5 font-semibold text-15 text-fondo hover:bg-fondo/10 focus-visible:outline-2 focus-visible:outline-fondo focus-visible:outline-offset-2 aria-disabled:cursor-progress aria-disabled:text-sobre-marino-tenue'

// Los cursos salen de «Mis Cursos»; la fecha y la hora para «Ahora», de la portada.
function HorarioEstudiante() {
  const { data: yo } = useYo()
  const cursos = useCursos()
  const inicio = useInicio()
  const excel = useExcelHorario()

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
          {/* aria-disabled y no `disabled`: el foco no se pierde mientras baja. */}
          <button
            type="button"
            aria-disabled={excel.isPending}
            onClick={() => {
              if (!excel.isPending) excel.mutate(periodo.codigo)
            }}
            className={BOTON_BANDA}
          >
            Exportar a Excel
          </button>
        </BandaVentana>
        <BarraTitulo titulo="Programación Horaria" derecha={periodo.codigo} />
        <Avisos>
          {excel.isError && (
            <Aviso
              tono="peligro"
              titulo="No se pudo descargar el horario."
              alCerrar={excel.reset}
            />
          )}
        </Avisos>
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

// Las secciones y sus bloques salen de la portada del docente (5.1) y los alumnos,
// de «Secciones y alumnos» (5.2): si el conteo falla o tarda, el horario sale igual.
function HorarioDocente() {
  const inicio = useInicioDocente()
  const secciones = useSecciones()

  if (inicio.isPending) return <Cargando />
  if (inicio.error)
    return (
      <ErrorCarga
        mensaje="No se pudo cargar tu horario."
        alReintentar={() => inicio.refetch()}
      />
    )

  const { periodo, fecha, hora } = inicio.data
  if (!periodo || !inicio.data.secciones.some((s) => s.bloques.length))
    return <Vacio mensaje="No tienes clases en este periodo." />

  const alumnos =
    secciones.data &&
    Object.fromEntries(secciones.data.secciones.map((s) => [s.id, s.alumnos]))
  const total = secciones.data?.secciones.reduce((n, s) => n + s.alumnos, 0)

  return (
    <>
      <BandaVentana
        carpeta="Carga académica"
        titulo={`Programación Horaria · ${periodo}`}
      >
        <span className="text-15 text-sobre-marino-tenue">
          {inicio.data.secciones.length}{' '}
          {inicio.data.secciones.length === 1 ? 'sección' : 'secciones'}
          {total !== undefined && ` · ${total} alumnos`}
        </span>
      </BandaVentana>
      <BarraTitulo titulo="Programación Horaria" derecha={periodo} />
      <ProgramacionDocente
        secciones={inicio.data.secciones}
        alumnos={alumnos}
        fecha={fecha}
        hora={hora}
        rutas={{
          asistencia: rutaDe('dasis'),
          notas: rutaDe('dnotas'),
          material: rutaDe('dmat'),
        }}
      />
    </>
  )
}

// Cada rol pide solo su endpoint (el otro daría 403); `PuertaAcceso` ya cargó `yo`.
function PaginaHorario() {
  const { data } = useYo()
  return data && rolDe(data.roles) === 'docente' ? (
    <HorarioDocente />
  ) : (
    <HorarioEstudiante />
  )
}

export const Route = createFileRoute('/_auth/horario')({
  component: PaginaHorario,
})
