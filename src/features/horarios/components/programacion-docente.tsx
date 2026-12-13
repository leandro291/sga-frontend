import { useId, useState } from 'react'
import { HorarioSemanal } from '@/components/horario-semanal'
import type { components } from '@/lib/api/schema'
import { enCurso, hhmm, semanaDe } from '../utils/semana'
import { CabeceraSemana, type Vista } from './cabecera-semana'
import { HojaClase, PanelClase } from './detalle-clase'
import {
  type ClaseDocente,
  DetalleClaseDocente,
  type RutasClase,
} from './detalle-clase-docente'
import { ListaClasesDocente } from './lista-clases-docente'

type Seccion = components['schemas']['SeccionDelDocente']

/**
 * La semana actual del docente (en escritorio, también como lista) y el detalle de
 * la clase elegida: panel a la derecha desde 1280 px y hoja modal por debajo.
 * `fecha` y `hora` son las del servidor; `alumnos` es el conteo por id de sección
 * (sin él, «—»). `secciones` trae al menos un bloque (si no, la ruta pinta el vacío).
 */
export function ProgramacionDocente({
  secciones,
  alumnos,
  fecha,
  hora,
  rutas,
}: {
  secciones: Seccion[]
  alumnos?: Record<number, number>
  fecha: string
  hora: string
  rutas: RutasClase
}) {
  const [id, setId] = useState<string>()
  const [vista, setVista] = useState<Vista>('semana')
  const [enHoja, setEnHoja] = useState(false)
  const tituloDetalle = useId()
  const tituloHoja = useId()

  const clases: ClaseDocente[] = secciones
    .flatMap((seccion) =>
      seccion.bloques.map((bloque) => ({
        id: `${seccion.id}-${bloque.tipo}-${bloque.dia}-${hhmm(bloque.inicio)}-${bloque.grupo ?? ''}`,
        seccion,
        bloque,
      })),
    )
    .sort(
      (a, b) =>
        a.bloque.dia - b.bloque.dia ||
        a.bloque.inicio.localeCompare(b.bloque.inicio),
    )

  const { ahora, hoy, lunes, desde, hasta } = semanaDe(
    fecha,
    hora,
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

  const detalle = (idTitulo?: string) => (
    <DetalleClaseDocente
      clase={elegida}
      alumnos={alumnos?.[elegida.seccion.id]}
      rutas={rutas}
      idTitulo={idTitulo}
    />
  )

  return (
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
            <ListaClasesDocente
              clases={clases}
              alumnos={alumnos}
              alElegir={elegir}
            />
          </div>
        )}
        {/* El celular no tiene vistas: siempre ve la semana. */}
        <div className={vista === 'lista' ? 'lg:hidden' : undefined}>
          <HorarioSemanal
            sesiones={clases.map(({ id, seccion, bloque }) => ({
              id,
              dia: bloque.dia,
              inicio: hhmm(bloque.inicio),
              fin: hhmm(bloque.fin),
              tipo: bloque.tipo,
              curso: `${seccion.curso_codigo} · ${seccion.seccion}`,
              nombre: seccion.curso_nombre,
              aula: bloque.aula,
            }))}
            lunes={lunes}
            ahora={ahora}
            seleccionada={elegida.id}
            alElegir={elegir}
          />
        </div>
      </section>

      <PanelClase idTitulo={tituloDetalle}>{detalle()}</PanelClase>

      {enHoja && (
        <HojaClase idTitulo={tituloHoja} alCerrar={() => setEnHoja(false)}>
          {detalle(tituloHoja)}
        </HojaClase>
      )}
    </div>
  )
}
