import type { LinkProps } from '@tanstack/react-router'
import { BandaVentana, BarraTitulo } from '@/components/banda-ventana'
import { Vacio } from '@/components/estados'
import { IconoTono } from '@/components/icono-tono'
import { PestanasRegistro } from '@/components/pestanas-registro'
import type { components } from '@/lib/api/schema'
import { DetalleSemanas } from './rejilla-semanas'
import { ResumenAsistencia } from './resumen-asistencia'

type Datos = components['schemas']['AsistenciaEstudiante']
type Seccion = components['schemas']['SeccionAsistencia']

// Botón sobre la banda marino (solo escritorio), como el de «Programación Horaria».
const BOTON_BANDA =
  'h-11 cursor-pointer rounded-lg border border-sobre-marino-tenue px-4.5 font-semibold text-15 text-fondo hover:bg-fondo/10 focus-visible:outline-2 focus-visible:outline-fondo focus-visible:outline-offset-2'

const CELDA_HOJA = 'border border-borde px-2 py-1.5 text-right tabular-nums'

/** Lo que sale en papel: periodo, alumno y la tabla de totales con el estado escrito. */
function HojaAsistencia({
  periodo,
  alumno,
  secciones,
}: {
  periodo: string | undefined
  alumno: string | undefined
  secciones: Seccion[]
}) {
  return (
    <div className="hidden print:block">
      <h2 className="font-bold text-20">
        Registro de Asistencia{periodo && ` · ${periodo}`}
      </h2>
      <p className="mt-1 mb-4 text-15">{alumno}</p>
      <table className="w-full border-collapse text-14">
        <thead>
          <tr className="text-left">
            {[
              'Curso',
              'Sección',
              'Sesiones',
              'Asistió',
              'Tardanza',
              'Falta',
              'Justificada',
              'Asistencia',
              'Estado',
            ].map((titulo) => (
              <th key={titulo} scope="col" className="border border-borde p-2">
                {titulo}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {secciones.map((s) => (
            <tr key={s.id}>
              <th
                scope="row"
                className="border border-borde px-2 py-1.5 text-left font-medium"
              >
                {s.curso_codigo} · {s.curso_nombre}
              </th>
              <td className={CELDA_HOJA}>{s.seccion}</td>
              <td className={CELDA_HOJA}>{s.programadas}</td>
              <td className={CELDA_HOJA}>{s.totales.A}</td>
              <td className={CELDA_HOJA}>{s.totales.T}</td>
              <td className={CELDA_HOJA}>{s.totales.F}</td>
              <td className={CELDA_HOJA}>{s.totales.J}</td>
              <td className={CELDA_HOJA}>{s.porcentaje} %</td>
              <td className="border border-borde px-2 py-1.5 font-semibold">
                {s.inhabilitado ? 'Inhabilitado' : '—'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/**
 * «Registro de Asistencia» del estudiante: la banda, los totales por curso y, en
 * escritorio, la cuadrícula del curso elegido. El front no calcula nada: el %, el
 * estado y la semana actual son los del servidor.
 */
export function AsistenciaEstudiante({
  datos,
  alumno,
  elegida,
  alElegir,
  rutaCalificaciones,
  rutaAsistencia,
}: {
  datos: Datos
  /** Nombre completo, para la hoja impresa. */
  alumno?: string
  /** `curso_codigo` pedido en la URL; sin él o desconocido, el primero. */
  elegida: string | undefined
  alElegir: (codigo: string) => void
  /** Las rutas de las pestañas del celular; una ausente queda atenuada. */
  rutaCalificaciones?: LinkProps['to']
  rutaAsistencia?: LinkProps['to']
}) {
  const { periodo, semana_actual: semana, secciones } = datos
  // Hay una sección por curso.
  const actual =
    secciones.find((s) => s.curso_codigo === elegida) ?? secciones[0]
  const inhabilitados = secciones.filter((s) => s.inhabilitado)
  const codigo = periodo ? ` · ${periodo.codigo}` : ''

  return (
    <>
      <div className="print:hidden">
        <BandaVentana
          carpeta="Gestión Educativa"
          titulo={`Registro de Asistencia${codigo}`}
        >
          {actual && (
            <button
              type="button"
              onClick={() => window.print()}
              className={BOTON_BANDA}
            >
              Imprimir
            </button>
          )}
        </BandaVentana>
        <BarraTitulo
          titulo="Registro de Asistencia"
          derecha={periodo?.codigo}
        />
        {actual && (
          <PestanasRegistro
            calificaciones={rutaCalificaciones}
            asistencia={rutaAsistencia}
          />
        )}
        {actual ? (
          <div className="flex flex-col lg:gap-7 lg:px-8 lg:pt-7 lg:pb-12">
            {/* Un estado, no un mensaje: no se cierra. */}
            {inhabilitados.length > 0 && (
              <section
                aria-label="Inhabilitación por inasistencias"
                className="flex items-start gap-3 border border-peligro bg-peligro-suave p-4 max-lg:border-x-0 lg:rounded-lg"
              >
                <IconoTono tono="peligro" className="size-6.5" />
                <ul className="flex flex-col gap-1.5 pt-0.5 font-semibold text-15">
                  {inhabilitados.map((s) => (
                    <li key={s.id}>
                      Llegaste al 30 % de faltas en {s.curso_nombre}: según el
                      reglamento quedas inhabilitado.
                    </li>
                  ))}
                </ul>
              </section>
            )}
            <ResumenAsistencia
              secciones={secciones}
              semanaActual={semana}
              elegida={actual.curso_codigo}
              alElegir={alElegir}
            />
            {/* `key`: la ventana de semanas es de cada curso. */}
            <DetalleSemanas
              key={actual.id}
              seccion={actual}
              semanaActual={semana}
            />
          </div>
        ) : (
          <Vacio mensaje="No tienes cursos matriculados en este periodo." />
        )}
      </div>
      {actual && (
        <HojaAsistencia
          periodo={periodo?.codigo}
          alumno={alumno}
          secciones={secciones}
        />
      )}
    </>
  )
}
