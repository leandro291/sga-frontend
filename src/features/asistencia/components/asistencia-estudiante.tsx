import { BandaVentana, BarraTitulo } from '@/components/banda-ventana'
import { Vacio } from '@/components/estados'
import { IconoTono } from '@/components/icono-tono'
import type { components } from '@/lib/api/schema'
import { DetalleSemanas } from './rejilla-semanas'
import { ResumenAsistencia } from './resumen-asistencia'

type Datos = components['schemas']['AsistenciaEstudiante']

/**
 * «Registro de Asistencia» del estudiante: la banda, los totales por curso y, en
 * escritorio, la cuadrícula del curso elegido. El front no calcula nada: el %, el
 * estado y la semana actual son los del servidor.
 */
export function AsistenciaEstudiante({
  datos,
  elegida,
  alElegir,
}: {
  datos: Datos
  /** `curso_codigo` pedido en la URL; sin él o desconocido, el primero. */
  elegida: string | undefined
  alElegir: (codigo: string) => void
}) {
  const { periodo, semana_actual: semana, secciones } = datos
  // Hay una sección por curso.
  const actual =
    secciones.find((s) => s.curso_codigo === elegida) ?? secciones[0]
  const inhabilitados = secciones.filter((s) => s.inhabilitado)
  const codigo = periodo ? ` · ${periodo.codigo}` : ''

  return (
    <>
      <BandaVentana
        carpeta="Gestión Educativa"
        titulo={`Registro de Asistencia${codigo}`}
      />
      <BarraTitulo titulo="Registro de Asistencia" derecha={periodo?.codigo} />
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
    </>
  )
}
