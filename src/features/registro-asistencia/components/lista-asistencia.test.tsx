import { fireEvent, render, screen, within } from '@testing-library/react'
import { useState } from 'react'
import { expect, it } from 'vitest'
import { ALUMNOS } from '../testing/asistencia'
import {
  conBorrador,
  faltantesComoAsistio,
  type Marcas,
} from '../utils/asistencia'
import { ListaAsistencia } from './lista-asistencia'

const [DIEGO, KEVIN] = ALUMNOS

function Prueba({ editable = true }: { editable?: boolean }) {
  const [marcas, setMarcas] = useState<Marcas>({})
  const alumnos = conBorrador(ALUMNOS, marcas)
  return (
    <ListaAsistencia
      alumnos={alumnos}
      editable={editable}
      ocupada={false}
      alMarcar={(id, m) => setMarcas((b) => ({ ...b, [id]: m }))}
      alMarcarFaltantes={() =>
        setMarcas((b) => ({ ...b, ...faltantesComoAsistio(alumnos) }))
      }
      acciones={null}
    />
  )
}

// La tabla (escritorio) y las tarjetas (celular) están a la vez en el DOM.
const tabla = () => within(screen.getByRole('table'))
const radios = (nombre: string) =>
  within(tabla().getByRole('radiogroup', { name: `Asistencia de ${nombre}` }))
const total = () =>
  screen.getByRole('list', { name: 'Totales de la sesión' }).textContent
const boton = (name: string | RegExp) => screen.getByRole('button', { name })

it('«N de M» e «Inhabilitado» con texto, solo para quien lo manda el servidor', () => {
  render(<Prueba />)
  const fila = tabla().getByRole('row', { name: new RegExp(KEVIN.nombre) })
  expect(fila).toHaveTextContent('Inhabilitado')
  expect(fila).toHaveTextContent('10 de 32')
  expect(
    tabla().getByRole('row', { name: new RegExp(DIEGO.nombre) }),
  ).not.toHaveTextContent('Inhabilitado')
})

it('marcar actualiza totales y conteos; «los que faltan» no cambia a quien ya tiene marca', () => {
  render(<Prueba />)
  fireEvent.click(radios(DIEGO.nombre).getByRole('radio', { name: 'F Falta' }))
  expect(total()).toContain('F Falta 1')
  expect(boton('Sin marcar 2')).toBeInTheDocument()

  fireEvent.click(boton('Marcar los que faltan como Asistió'))
  expect(total()).toContain('A Asistió 2')
  expect(total()).toContain('F Falta 1')
  expect(
    radios(DIEGO.nombre).getByRole('radio', { name: 'F Falta' }),
  ).toBeChecked()
  expect(boton('Marcar los que faltan como Asistió')).toHaveAttribute(
    'aria-disabled',
    'true',
  )
  fireEvent.click(boton('Sin marcar 0'))
  expect(
    screen.getByText('Todos los alumnos están marcados.'),
  ).toBeInTheDocument()
})

it('en «Sin marcar», la fila con el foco no sale al marcarla: sale al pasar a otra', () => {
  render(<Prueba />)
  fireEvent.click(boton('Sin marcar 3'))
  const radio = radios(DIEGO.nombre).getByRole('radio', { name: 'A Asistió' })
  radio.focus()
  fireEvent.click(radio)
  expect(radio).toHaveFocus()
  // Flechas: otra marca del mismo grupo, sin perder el foco.
  const tarde = radios(DIEGO.nombre).getByRole('radio', { name: 'T Tardanza' })
  tarde.focus()
  fireEvent.click(tarde)
  expect(tarde).toBeChecked()

  fireEvent.focus(
    radios(KEVIN.nombre).getByRole('radio', { name: 'A Asistió' }),
  )
  radios(KEVIN.nombre).getByRole('radio', { name: 'A Asistió' }).focus()
  expect(tabla().queryByText(DIEGO.nombre)).not.toBeInTheDocument()
})

it('son radios nativos con un `name` por alumno y de solo lectura van desactivados', () => {
  const { unmount } = render(<Prueba />)
  const nombres = radios(DIEGO.nombre)
    .getAllByRole('radio')
    .map((r) => r.getAttribute('name'))
  expect(new Set(nombres).size).toBe(1)
  expect(
    radios(KEVIN.nombre).getAllByRole('radio')[0].getAttribute('name'),
  ).not.toBe(nombres[0])
  unmount()

  render(<Prueba editable={false} />)
  for (const radio of tabla().getAllByRole('radio'))
    expect(radio).toBeDisabled()
})
