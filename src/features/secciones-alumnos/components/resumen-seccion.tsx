import type { ReactNode } from 'react'
import type { components } from '@/lib/api/schema'
import { Nota } from './nota'

// Mismas cuatro cifras en dos tamaños: fila de 4 en escritorio y 2×2 en el celular.
// Los valores llegan hechos del back (promedio entero por alumno, 1 decimal en la sección).
export function ResumenSeccion({
  resumen,
}: {
  resumen: components['schemas']['ResumenSeccion']
}) {
  const datos: [string, ReactNode][] = [
    ['Alumnos', resumen.alumnos],
    ['Asistencia promedio', `${resumen.asistencia_promedio} %`],
    [
      'Promedio parcial',
      <Nota
        key="promedio"
        valor={resumen.promedio_parcial}
        minimo={10.5}
        decimales={1}
      />,
    ],
    [
      'Clases registradas',
      `${resumen.clases_registradas} de ${resumen.clases_programadas}`,
    ],
  ]
  return (
    <dl className="grid grid-cols-2 rounded-lg border border-borde bg-superficie lg:grid-cols-4 lg:rounded-none lg:border-0 lg:border-atenuado lg:border-b">
      {datos.map(([etiqueta, valor]) => (
        <div
          key={etiqueta}
          className="flex flex-col gap-0.5 border-atenuado px-3.5 py-2.5 max-lg:nth-[n+3]:border-t max-lg:even:border-l lg:not-first:border-l lg:px-5.5 lg:py-4"
        >
          <dt className="text-13 text-texto-2">{etiqueta}</dt>
          <dd className="font-bold text-16 tabular-nums lg:text-17">{valor}</dd>
        </div>
      ))}
    </dl>
  )
}
