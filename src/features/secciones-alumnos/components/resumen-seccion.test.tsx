import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { ALUMNOS } from '../testing/secciones'
import { ResumenSeccion } from './resumen-seccion'

const dato = (etiqueta: string) =>
  screen.getByText(etiqueta).nextElementSibling as HTMLElement

it('muestra las cuatro cifras tal como llegan', () => {
  render(<ResumenSeccion resumen={ALUMNOS.resumen} />)
  expect(dato('Alumnos')).toHaveTextContent('3')
  expect(dato('Asistencia promedio')).toHaveTextContent('93 %')
  expect(dato('Promedio parcial')).toHaveTextContent('10.0')
  expect(dato('Promedio parcial').firstElementChild).toHaveClass('text-peligro')
  expect(dato('Clases registradas')).toHaveTextContent('27 de 32')
})

it('sin promedio parcial se ve «—»', () => {
  render(
    <ResumenSeccion resumen={{ ...ALUMNOS.resumen, promedio_parcial: null }} />,
  )
  expect(dato('Promedio parcial')).toHaveTextContent('—')
})

it('un promedio parcial de 10,5 aprueba', () => {
  render(
    <ResumenSeccion resumen={{ ...ALUMNOS.resumen, promedio_parcial: 10.5 }} />,
  )
  expect(dato('Promedio parcial').firstElementChild).toHaveClass(
    'text-nota-aprobada',
  )
})

it('en escritorio la etiqueta dice «de la sección»; en el celular, solo «Promedio parcial»', () => {
  render(<ResumenSeccion resumen={ALUMNOS.resumen} />)
  const etiqueta = screen.getByText('Promedio parcial')
  expect(etiqueta).toHaveTextContent('Promedio parcial de la sección')
  expect(screen.getByText('de la sección', { exact: false })).toHaveClass(
    'max-lg:hidden',
  )
})
