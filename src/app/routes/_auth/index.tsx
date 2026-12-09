import { createFileRoute } from '@tanstack/react-router'
import { Avisos } from '@/components/aviso'
import { useYo } from '@/features/auth/api/use-yo'
import { rolDe } from '@/features/barra-sga/utils/catalogo'
import { useConstancia } from '@/features/constancias/api/use-constancia'
import {
  AvisoConstancia,
  ImprimirConstancia,
} from '@/features/constancias/components/imprimir-constancia'
import { EspacioEstudiante } from '@/features/espacio-estudiante/components/espacio-estudiante'

// La portada del estudiante es la 2.1; la del docente llega con la 5.1 y hasta
// entonces solo lleva el título. Un docente no llama al endpoint (daría 403).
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
  return (
    <h1 className="px-7.5 py-6 font-bold text-22 text-marino">
      Espacio de trabajo
    </h1>
  )
}

export const Route = createFileRoute('/_auth/')({ component: Inicio })
