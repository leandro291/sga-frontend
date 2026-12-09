import { createFileRoute } from '@tanstack/react-router'
import { useRef } from 'react'
import { BandaVentana, BarraTitulo } from '@/components/banda-ventana'
import { Cargando, ErrorCarga, Vacio } from '@/components/estados'
import { useYo } from '@/features/auth/api/use-yo'
import { useConstancia } from '@/features/constancias/api/use-constancia'
import {
  AvisoConstancia,
  ImprimirConstancia,
} from '@/features/constancias/components/imprimir-constancia'
import {
  useGuardarBorrador,
  useMatricula,
} from '@/features/matricula/api/use-matricula'
import { CabeceraMatricula } from '@/features/matricula/components/cabecera-matricula'
import { CursosHabilitados } from '@/features/matricula/components/cursos-habilitados'
import { HorarioResultante } from '@/features/matricula/components/horario-resultante'
import { Matricular } from '@/features/matricula/components/matricular'
import { ValidacionMatricula } from '@/features/matricula/components/validacion-matricula'
import { cn } from '@/lib/utils'

// Botón sobre la franja marino (escritorio y celular): borde y texto claros, foco claro.
const BOTON_MARINO =
  'justify-center rounded-lg border border-sobre-marino-tenue px-4.5 text-fondo hover:bg-fondo/10 hover:text-fondo focus-visible:outline-fondo'

function PaginaMatricula() {
  const { data: yo } = useYo()
  const { data, error, isPending, refetch } = useMatricula()
  const guardar = useGuardarBorrador()
  const constancia = useConstancia()
  const paneles = useRef<(HTMLElement | null)[]>([])

  if (isPending) return <Cargando />
  // Con datos en pantalla, un error al releer («Verificar pago») no los reemplaza.
  if (!data)
    return error.cause === 404 ? (
      <Vacio mensaje="No hay matrícula abierta." />
    ) : (
      <ErrorCarga
        mensaje="No se pudo cargar la matrícula."
        alReintentar={() => refetch()}
      />
    )

  const titulo = `Matrícula · ${data.periodo}`
  const estado =
    data.estado === 'completado'
      ? ({ tono: 'exito', texto: 'Completada' } as const)
      : ({ tono: 'borrador', texto: 'Borrador' } as const)
  // Con la matrícula completada; se pinta en la banda (escritorio) y bajo la barra (celular),
  // que son excluyentes por CSS: solo uno se ve, y comparten la mutación `constancia`.
  const numero = data.estado === 'completado' ? data.numero : null
  const imprimir = (clase?: string) =>
    numero ? (
      <ImprimirConstancia
        constancia={constancia}
        periodo={data.periodo}
        numero={numero}
        className={cn(BOTON_MARINO, clase)}
      />
    ) : null
  return (
    <Matricular
      matricula={data}
      guardar={guardar}
      avisos={<AvisoConstancia constancia={constancia} />}
      enfocar={() => {
        for (const panel of paneles.current) panel?.focus()
      }}
    >
      {({ banda, barra }) => (
        <>
          <BandaVentana
            carpeta="Gestión Educativa"
            titulo={`${titulo} - ${yo?.apellido_paterno} ${yo?.apellido_materno}`}
            estado={estado}
          >
            {banda}
            {imprimir()}
          </BandaVentana>
          <BarraTitulo titulo={titulo} estado={estado} />
          {numero && (
            <div className="bg-marino px-4 pb-3 lg:hidden">
              {imprimir('w-full')}
            </div>
          )}
          <div className="flex flex-col gap-4 p-4 lg:gap-7 lg:px-8 lg:pt-7 lg:pb-12">
            <CabeceraMatricula matricula={data} />
            <ValidacionMatricula matricula={data} paneles={paneles} />
            <CursosHabilitados matricula={data} guardar={guardar} />
            <HorarioResultante matricula={data} />
          </div>
          {barra}
        </>
      )}
    </Matricular>
  )
}

export const Route = createFileRoute('/_auth/matricula')({
  component: PaginaMatricula,
})
