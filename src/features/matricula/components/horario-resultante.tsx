import { useId } from 'react'
import { HorarioSemanal, type Sesion } from '@/components/horario-semanal'
import type { components } from '@/lib/api/schema'

type Matricula = components['schemas']['Matricula']

const hora = (h: string) => h.slice(0, 5)

/** Las sesiones de la sección elegida de cada curso y de su grupo elegido. */
function sesionesElegidas(matricula: Matricula): Sesion[] {
  return matricula.cursos.flatMap((c) => {
    if (!c.elegida) return []
    const seccion = c.secciones.find((s) => s.id === c.elegida?.seccion)
    const grupo = seccion?.grupos.find((g) => g.id === c.elegida?.grupo)
    if (!seccion) return []
    const aula = [seccion.codigo, grupo?.codigo].filter(Boolean).join(' · ')
    return [...seccion.bloques, ...(grupo?.bloques ?? [])].map((b) => ({
      id: `${c.codigo}-${b.tipo}-${b.dia}-${b.inicio}`,
      dia: b.dia,
      inicio: hora(b.inicio),
      fin: hora(b.fin),
      tipo: b.tipo,
      curso: c.codigo,
      nombre: c.nombre,
      aula: `Sec. ${aula}`,
    }))
  })
}

/**
 * «Horario resultante»: la plantilla semanal con las clases de lo elegido;
 * las que se pisan salen marcadas «Cruce». Sin fechas: es una semana tipo.
 */
export function HorarioResultante({ matricula }: { matricula: Matricula }) {
  const titulo = useId()
  const sesiones = sesionesElegidas(matricula)
  return (
    <section
      aria-labelledby={titulo}
      className="overflow-hidden rounded-lg border border-borde bg-superficie"
    >
      <div className="flex min-h-11 items-center border-borde border-b px-4 py-2 lg:min-h-13 lg:px-5.5">
        <h2
          id={titulo}
          className="font-bold text-16 text-marino lg:font-semibold"
        >
          Horario resultante
        </h2>
      </div>
      {sesiones.length ? (
        <HorarioSemanal sesiones={sesiones} />
      ) : (
        <p className="p-4 text-14 text-texto-2 lg:px-5.5">
          Elige un curso para ver tu horario.
        </p>
      )}
    </section>
  )
}
