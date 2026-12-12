import { screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { ASISTENCIA, PROGRAMACION } from '../testing/asistencia'
import { pintar } from '../testing/pintar'
import { AsistenciaEstudiante } from './asistencia-estudiante'

const montar = (datos = ASISTENCIA) =>
  pintar(
    <AsistenciaEstudiante
      datos={datos}
      elegida={undefined}
      alElegir={() => {}}
    />,
  )

const bloque = () =>
  screen.findByRole('region', { name: 'Inhabilitación por inasistencias' })

it('con un curso inhabilitado, el bloque fijo lo nombra y no se puede cerrar', async () => {
  montar()
  const bloqueInhabilitado = await bloque()
  expect(bloqueInhabilitado).toHaveTextContent(
    'Llegaste al 30 % de faltas en Sistemas Digitales: según el reglamento quedas inhabilitado.',
  )
  expect(bloqueInhabilitado).not.toHaveTextContent('Programación Web II')
  expect(
    screen.queryByRole('button', { name: /Cerrar/ }),
  ).not.toBeInTheDocument()
})

it('sin cursos inhabilitados no sale el bloque ni el chip', async () => {
  montar({
    ...ASISTENCIA,
    secciones: [PROGRAMACION],
  })
  await screen.findByRole('heading', { name: /Asistencia por semana/ })
  expect(
    screen.queryByRole('region', { name: 'Inhabilitación por inasistencias' }),
  ).not.toBeInTheDocument()
  expect(screen.queryByText('Inhabilitado')).not.toBeInTheDocument()
})
