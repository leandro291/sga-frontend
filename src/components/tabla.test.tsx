import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { type ColumnaTabla, Tabla } from './tabla'

type Alumno = { codigo: string; nombre: string }

const columnas: ColumnaTabla<Alumno>[] = [
  { accessorKey: 'codigo', header: 'Código' },
  { accessorKey: 'nombre', header: 'Apellidos y nombres' },
]

it('pinta cabeceras y filas', () => {
  render(
    <Tabla
      columnas={columnas}
      datos={[{ codigo: '2415210318', nombre: 'Quispe Huamán, Alejandra' }]}
      titulo="Lista de alumnos"
      vacio="Sin alumnos."
    />,
  )
  const region = screen.getByRole('region', { name: 'Lista de alumnos' })
  expect(region).toHaveAttribute('tabindex', '0')
  expect(
    screen.getByRole('columnheader', { name: 'Apellidos y nombres' }),
  ).toBeInTheDocument()
  expect(
    screen.getByRole('cell', { name: 'Quispe Huamán, Alejandra' }),
  ).toBeInTheDocument()
})

it('sin datos muestra el vacío', () => {
  render(
    <Tabla
      columnas={columnas}
      datos={[]}
      titulo="Lista de alumnos"
      vacio="Ningún alumno coincide."
    />,
  )
  expect(screen.getByText('Ningún alumno coincide.')).toBeInTheDocument()
  expect(screen.queryByRole('table')).not.toBeInTheDocument()
})

it('marca la fila destacada con aria-current', () => {
  render(
    <Tabla
      columnas={columnas}
      datos={[
        { codigo: '1', nombre: 'Uno' },
        { codigo: '2', nombre: 'Dos' },
      ]}
      titulo="Lista de alumnos"
      vacio={null}
      destacada={(a) => a.codigo === '2'}
    />,
  )
  expect(screen.getByRole('row', { name: /Dos/ })).toHaveAttribute(
    'aria-current',
    'true',
  )
  expect(screen.getByRole('row', { name: /Uno/ })).not.toHaveAttribute(
    'aria-current',
  )
})

it('con `clicable` la fila es el ancla de la capa del botón y avisa con el hover', () => {
  render(
    <Tabla
      columnas={columnas}
      datos={[{ codigo: '1', nombre: 'Uno' }]}
      titulo="Lista de alumnos"
      vacio="Sin alumnos."
      clicable
    />,
  )
  expect(screen.getAllByRole('row')[1]).toHaveClass(
    'relative',
    'hover:bg-accion-suave',
  )
})
