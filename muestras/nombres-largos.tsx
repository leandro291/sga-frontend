import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { AsistenciaEstudiante } from '@/features/asistencia/components/asistencia-estudiante'
import { ASISTENCIA } from '@/features/asistencia/testing/asistencia'
import { Calificaciones } from '@/features/calificaciones/components/calificaciones'
import { EN_CURSO } from '@/features/calificaciones/testing/calificaciones'
import { MisSecciones } from '@/features/espacio-docente/components/mis-secciones'
import { NotasUnidad4 } from '@/features/espacio-docente/components/notas-unidad-4'
import { INICIO } from '@/features/espacio-docente/testing/inicio'
import { ListaAlumnos } from '@/features/secciones-alumnos/components/lista-alumnos'
import { SelectorSeccion } from '@/features/secciones-alumnos/components/selector-seccion'
import {
  ALUMNOS,
  SECCIONES,
} from '@/features/secciones-alumnos/testing/secciones'
import { montar } from './montar'

// Extremos creíbles: curso de unos 90 caracteres y persona de unos 60.
const CURSO =
  'Formulación y Evaluación de Proyectos de Inversión en Sistemas de Información Empresarial'
const DOCENTE = 'Dr. Maximiliano Alejandro Fernández de Córdova y Villavicencio'
const ALUMNO = 'Montenegro de la Torre Villavicencio, María de los Ángeles'

const largo = <T extends { curso_nombre: string }>(s: T) => ({
  ...s,
  curso_nombre: CURSO,
})
const periodo = {
  ...EN_CURSO,
  cursos: EN_CURSO.cursos.map((c) => ({
    ...c,
    nombre: CURSO,
    docente: DOCENTE,
  })),
}
const rutas = { notas: '/notas', asistencia: '/asistencia' } as const
const secciones = SECCIONES.map(largo)

// Las mismas cajas que arman las rutas reales, para medir a su ancho.
function Pantallas() {
  return (
    <main>
      <Calificaciones
        periodos={[periodo]}
        elegido={periodo}
        curso={periodo.cursos[0]}
        alElegirPeriodo={() => {}}
        alElegirCurso={() => {}}
        rutaAsistencia="/asistencia"
      />

      {/* Portada del docente: dos columnas desde `lg`. */}
      <div className="flex flex-col gap-3.5 px-3 pt-4 pb-6 lg:flex-row lg:flex-wrap lg:items-start lg:gap-7 lg:px-9.5 lg:pt-8 lg:pb-12">
        <div className="flex min-w-0 flex-col lg:flex-[2_1_35rem]">
          <MisSecciones
            periodo={INICIO.periodo}
            secciones={INICIO.secciones.map(largo)}
            rutas={rutas}
            className="max-lg:hidden"
          />
          <NotasUnidad4
            secciones={INICIO.secciones.map(largo)}
            rutas={rutas}
            className="lg:hidden"
          />
        </div>
        <div className="min-w-0 lg:flex-[1_1_20rem]" />
      </div>

      <AsistenciaEstudiante
        datos={{
          ...ASISTENCIA,
          secciones: ASISTENCIA.secciones.map(largo),
        }}
        alumno={ALUMNO}
        elegida={undefined}
        alElegir={() => {}}
        rutaCalificaciones="/calificaciones"
      />

      <div className="lg:flex lg:flex-col lg:gap-7 lg:px-8 lg:pt-7 lg:pb-12">
        <SelectorSeccion
          secciones={secciones}
          elegida={secciones[0].id}
          alElegir={() => {}}
        />
        <section
          aria-labelledby="lista"
          className="flex flex-col max-lg:gap-4 max-lg:px-4 max-lg:pt-4 max-lg:pb-6 lg:overflow-hidden lg:rounded-lg lg:border lg:border-borde lg:bg-superficie"
        >
          <h2
            id="lista"
            className="font-semibold text-16 text-marino max-lg:sr-only lg:flex lg:min-h-14.5 lg:items-center lg:border-borde lg:border-b lg:px-5.5"
          >
            Lista de alumnos · {secciones[0].curso_codigo} {CURSO}
          </h2>
          <ListaAlumnos
            alumnos={ALUMNOS.alumnos.map((a) => ({ ...a, nombre: ALUMNO }))}
          />
        </section>
      </div>
    </main>
  )
}

// Las pantallas traen enlaces de TanStack Router: uno de una sola ruta basta.
const router = createRouter({
  routeTree: createRootRoute({ component: Pantallas }),
  history: createMemoryHistory({ initialEntries: ['/'] }),
})

montar(<RouterProvider router={router} />)
