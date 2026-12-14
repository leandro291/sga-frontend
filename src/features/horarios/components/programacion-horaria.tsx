import { useId, useState } from 'react'
import { HorarioSemanal } from '@/components/horario-semanal'
import type { components } from '@/lib/api/schema'
import { enCurso, hhmm, semanaDe } from '../utils/semana'
import { CabeceraSemana, type Vista } from './cabecera-semana'
import {
  type Clase,
  DetalleClase,
  HojaClase,
  PanelClase,
} from './detalle-clase'
import { ListaClases } from './lista-clases'

type Curso = components['schemas']['CursoCursado']

/**
 * La semana actual del alumno (en escritorio, también como lista) y el detalle de
 * la clase elegida: panel a la derecha desde 1280 px y hoja modal por debajo.
 * Al imprimir sale solo una hoja con el periodo, el alumno y la lista.
 * `fecha` y `hora` son las del servidor. `cursos` trae al menos una clase (si no,
 * la ruta pinta el vacío).
 */
export function ProgramacionHoraria({
  periodo,
  alumno,
  cursos,
  fecha,
  hora,
  inicio,
}: {
  periodo: string
  alumno?: string
  cursos: Curso[]
  fecha: string
  hora: string
  /** Primer día del periodo, que puede no haber empezado. */
  inicio?: string
}) {
  const [id, setId] = useState<string>()
  const [vista, setVista] = useState<Vista>('semana')
  const [enHoja, setEnHoja] = useState(false)
  const tituloDetalle = useId()
  const tituloHoja = useId()

  const clases: Clase[] = cursos
    .flatMap((curso) =>
      curso.horario.map((bloque) => ({
        id: `${curso.codigo}-${bloque.tipo}-${bloque.dia}-${bloque.inicio}`,
        curso,
        bloque,
      })),
    )
    .sort(
      (a, b) =>
        a.bloque.dia - b.bloque.dia ||
        a.bloque.inicio.localeCompare(b.bloque.inicio),
    )

  // Antes del primer día no hay «hoy»: se ve la primera semana, sin clases pasadas.
  const sinEmpezar = !!inicio && fecha < inicio
  const { ahora, hoy, lunes, desde, hasta } = semanaDe(
    sinEmpezar ? inicio : fecha,
    sinEmpezar ? '00:00' : hora,
    clases.some((c) => c.bloque.dia === 7),
  )

  const elegida =
    clases.find((c) => c.id === id) ??
    clases.find((c) => enCurso(c.bloque, hoy, hora)) ??
    clases[0]

  function elegir(nueva: string) {
    setId(nueva)
    // Desde `xl` el panel está a la vista; por debajo no cabe y se abre la hoja.
    if (!window.matchMedia('(min-width: 80rem)').matches) setEnHoja(true)
  }

  return (
    <>
      <div className="print:hidden">
        <div className="lg:px-8 lg:pt-7 lg:pb-12 xl:flex xl:items-start xl:gap-7">
          <section
            aria-label="Horario de la semana"
            className="min-w-0 lg:overflow-hidden lg:rounded-lg lg:border lg:border-borde lg:bg-superficie xl:flex-1"
          >
            <CabeceraSemana
              vista={vista}
              alCambiar={setVista}
              desde={desde}
              hasta={hasta}
            />
            {vista === 'lista' && (
              <div className="max-lg:hidden">
                <ListaClases clases={clases} alElegir={elegir} />
              </div>
            )}
            {/* El celular no tiene vistas: siempre ve la semana. */}
            <div className={vista === 'lista' ? 'lg:hidden' : undefined}>
              <HorarioSemanal
                sesiones={clases.map(({ id, curso, bloque }) => ({
                  id,
                  dia: bloque.dia,
                  inicio: hhmm(bloque.inicio),
                  fin: hhmm(bloque.fin),
                  tipo: bloque.tipo,
                  curso: curso.codigo,
                  nombre: curso.nombre,
                  aula: bloque.aula,
                }))}
                lunes={lunes}
                ahora={sinEmpezar ? undefined : ahora}
                seleccionada={elegida.id}
                alElegir={elegir}
              />
            </div>
          </section>

          <PanelClase idTitulo={tituloDetalle}>
            <DetalleClase clase={elegida} />
          </PanelClase>

          {enHoja && (
            <HojaClase idTitulo={tituloHoja} alCerrar={() => setEnHoja(false)}>
              <DetalleClase clase={elegida} idTitulo={tituloHoja} />
            </HojaClase>
          )}
        </div>
      </div>

      {/* En papel la grilla saldría como un solo día (ancho de celular): va la lista. */}
      <div className="hidden print:block">
        <h2 className="px-5.5 font-bold text-20">
          Programación Horaria · {periodo}
        </h2>
        <p className="mt-1 mb-4 px-5.5 text-15">{alumno}</p>
        <ListaClases clases={clases} />
      </div>
    </>
  )
}
