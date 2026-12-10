import { useId, useState } from 'react'
import { HorarioSemanal } from '@/components/horario-semanal'
import type { components } from '@/lib/api/schema'
import { textoPlazo } from '@/utils/fecha'
import { type Clase, DetalleClase, HojaClase } from './detalle-clase'
import { ListaClases } from './lista-clases'

type Curso = components['schemas']['CursoCursado']

const hhmm = (hora: string) => hora.slice(0, 5)
// «2026-11-30» en la hora del navegador (el formato sueco es el ISO).
const iso = (d: Date) => d.toLocaleDateString('sv')
const VISTAS = { semana: 'Semana', lista: 'Lista' }

/**
 * La semana actual del alumno (en escritorio, también como lista) y el detalle de
 * la clase elegida: panel a la derecha en escritorio y hoja modal en el celular.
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
}: {
  periodo: string
  alumno?: string
  cursos: Curso[]
  fecha: string
  hora: string
}) {
  const [id, setId] = useState<string>()
  const [vista, setVista] = useState<keyof typeof VISTAS>('semana')
  const [enHoja, setEnHoja] = useState(false)
  const tituloDetalle = useId()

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

  // Sin zona: se arma como hora local, que es como la lee `HorarioSemanal`.
  const ahora = new Date(`${fecha}T${hhmm(hora)}`)
  const hoy = ahora.getDay() || 7
  const delLunes = (dias: number) =>
    new Date(
      ahora.getFullYear(),
      ahora.getMonth(),
      ahora.getDate() - hoy + 1 + dias,
    )
  const lunes = delLunes(0)
  const ultimo = delLunes(clases.some((c) => c.bloque.dia === 7) ? 6 : 5)

  const enCurso = ({ bloque }: Clase) =>
    bloque.dia === hoy &&
    hhmm(bloque.inicio) <= hhmm(hora) &&
    hhmm(hora) < hhmm(bloque.fin)
  const elegida =
    clases.find((c) => c.id === id) ?? clases.find(enCurso) ?? clases[0]

  function elegir(nueva: string) {
    setId(nueva)
    // En escritorio el panel ya está a la vista; en el celular se abre la hoja.
    if (!window.matchMedia('(min-width: 64rem)').matches) setEnHoja(true)
  }

  return (
    <>
      <div className="print:hidden">
        <div className="lg:flex lg:flex-col lg:gap-7 lg:px-8 lg:pt-7 lg:pb-12 xl:flex-row xl:items-start">
          <section
            aria-label="Horario de la semana"
            className="min-w-0 lg:overflow-hidden lg:rounded-lg lg:border lg:border-borde lg:bg-superficie xl:flex-1"
          >
            <div className="flex flex-wrap items-center gap-x-7 gap-y-4 border-borde border-b px-5.5 py-4 max-lg:hidden">
              <fieldset
                aria-label="Vista"
                className="flex rounded-lg bg-atenuado p-1"
              >
                {(['semana', 'lista'] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    aria-pressed={vista === v}
                    onClick={() => setVista(v)}
                    className={`h-11 cursor-pointer rounded-md px-4.5 font-semibold text-15 focus-visible:outline-2 focus-visible:outline-accion focus-visible:outline-offset-2 ${vista === v ? 'bg-superficie text-marino' : 'text-texto-2'}`}
                  >
                    {VISTAS[v]}
                  </button>
                ))}
              </fieldset>
              <p className="text-15 text-texto-2">
                Semana del {textoPlazo(iso(lunes), iso(ultimo))}
              </p>
            </div>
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
                ahora={ahora}
                seleccionada={elegida.id}
                alElegir={elegir}
              />
            </div>
          </section>

          <aside
            aria-labelledby={tituloDetalle}
            className="overflow-hidden rounded-lg border border-borde bg-superficie max-lg:hidden xl:w-80 xl:flex-none"
          >
            <div className="flex min-h-13 items-center border-borde border-b px-5.5">
              <h2
                id={tituloDetalle}
                className="font-semibold text-16 text-marino"
              >
                Detalle de la clase
              </h2>
            </div>
            <div aria-live="polite" className="flex flex-col gap-4 p-5.5">
              <DetalleClase clase={elegida} />
            </div>
          </aside>

          {enHoja && (
            <HojaClase clase={elegida} alCerrar={() => setEnHoja(false)} />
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
