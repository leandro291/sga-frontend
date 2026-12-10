import { createFileRoute } from '@tanstack/react-router'
import { Avisos } from '@/components/aviso'
import { useYo } from '@/features/auth/api/use-yo'
import { CARPETAS, rolDe } from '@/features/barra-sga/utils/catalogo'
import { useConstancia } from '@/features/constancias/api/use-constancia'
import {
  AvisoConstancia,
  ImprimirConstancia,
} from '@/features/constancias/components/imprimir-constancia'
import { EspacioDocente } from '@/features/espacio-docente/components/espacio-docente'
import { EspacioEstudiante } from '@/features/espacio-estudiante/components/espacio-estudiante'

// La ruta de una ventana del docente, si ya tiene pantalla (`catalogo.ts`).
const rutaDe = (id: string) =>
  CARPETAS.docente.flatMap((c) => c.ventanas).find((v) => v.id === id)?.ruta

// Estudiante (2.1) y docente (5.1): cada uno pide solo su endpoint (el otro daría 403).
// Los accesos del docente sin pantalla salen atenuados: se encienden al llegar su `ruta`.
function Inicio() {
  const { data } = useYo()
  const constancia = useConstancia()
  if (data && rolDe(data.roles) === 'estudiante')
    return (
      <>
        <EspacioEstudiante
          imprimir={(matricula) => (
            <ImprimirConstancia
              {...matricula}
              constancia={constancia}
              className="max-lg:border-atenuado max-lg:border-t max-lg:px-4"
            />
          )}
        />
        <Avisos>
          <AvisoConstancia constancia={constancia} />
        </Avisos>
      </>
    )
  if (data && rolDe(data.roles) === 'docente')
    return (
      <EspacioDocente
        rutas={{
          notas: rutaDe('dnotas'),
          asistencia: rutaDe('dasis'),
          material: rutaDe('dmat'),
        }}
      />
    )
  return (
    <h1 className="px-7.5 py-6 font-bold text-22 text-marino">
      Espacio de trabajo
    </h1>
  )
}

export const Route = createFileRoute('/_auth/')({ component: Inicio })
