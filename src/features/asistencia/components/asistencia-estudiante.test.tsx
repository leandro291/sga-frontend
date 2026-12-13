import { fireEvent, screen, within } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { ASISTENCIA, PROGRAMACION } from '../testing/asistencia'
import { pintar } from '../testing/pintar'
import { AsistenciaEstudiante } from './asistencia-estudiante'

const montar = (datos = ASISTENCIA) =>
  pintar(
    <AsistenciaEstudiante
      datos={datos}
      alumno="Alejandra Quispe Rojas"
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

it('«Imprimir» llama a window.print(); la hoja trae periodo, alumno y la tabla con totales e «Inhabilitado»', async () => {
  const imprimir = vi.spyOn(window, 'print').mockImplementation(() => {})
  montar()
  fireEvent.click(await screen.findByRole('button', { name: 'Imprimir' }))
  expect(imprimir).toHaveBeenCalledOnce()

  // La hoja es la única con encabezados de fila (`th scope="row"`).
  const hoja = screen
    .getAllByRole('table')
    .find((t) => within(t).queryAllByRole('rowheader').length > 0)
  if (!hoja) throw new Error('falta la hoja de impresión')
  const hojaCompleta = hoja.parentElement as HTMLElement
  expect(hojaCompleta).toHaveClass('hidden', 'print:block')
  expect(hojaCompleta).toHaveTextContent('Registro de Asistencia · 2026B')
  expect(hojaCompleta).toHaveTextContent('Alejandra Quispe Rojas')
  const fila = (curso: string) =>
    within(hoja)
      .getByRole('rowheader', { name: new RegExp(curso) })
      .closest('tr') as HTMLElement
  expect(fila('ISEE504')).toHaveTextContent('Inhabilitado')
  expect(fila('ISEE504')).toHaveTextContent('59 %')
  expect(fila('ISEE503')).not.toHaveTextContent('Inhabilitado')
  imprimir.mockRestore()
})

it('sin cursos no hay «Imprimir» ni hoja', async () => {
  montar({ ...ASISTENCIA, secciones: [] })
  await screen.findByText('No tienes cursos matriculados en este periodo.')
  expect(
    screen.queryByRole('button', { name: 'Imprimir' }),
  ).not.toBeInTheDocument()
})
