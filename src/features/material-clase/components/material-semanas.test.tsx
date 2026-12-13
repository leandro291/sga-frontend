import { fireEvent, render, screen, within } from '@testing-library/react'
import { expect, it } from 'vitest'
import { MaterialSemanas } from '@/components/material/material-semanas'
import { SECCION_CON_SILABO, SECCION_SIN_SILABO } from '../testing/material'

const pintar = (seccion = SECCION_CON_SILABO, semanaActual = 2) =>
  render(
    <MaterialSemanas
      seccion={seccion}
      semanaActual={semanaActual}
      docente="Dr. Jorge Villanueva"
    />,
  )

const unidad = (nombre: RegExp) => screen.getByRole('button', { name: nombre })
const semana = (n: number) =>
  screen.getByRole('listitem', { name: `Semana ${n}` })

it('4 unidades con la actual abierta, y cada semana con su estado y su material', () => {
  pintar()
  expect(screen.getAllByRole('button', { name: /^Unidad \d/ })).toHaveLength(4)
  expect(unidad(/^Unidad 1/)).toHaveAttribute('aria-expanded', 'true')
  expect(unidad(/^Unidad 1/)).toHaveTextContent(
    'En cursoSemanas 1 a 4 · 3 materiales',
  )
  expect(unidad(/^Unidad 2/)).toHaveAttribute('aria-expanded', 'false')
  expect(unidad(/^Unidad 2/)).toHaveTextContent('Próxima')

  expect(semana(1)).toHaveTextContent('31 ago – 5 sep')
  expect(semana(1)).toHaveTextContent('Introducción a React')
  expect(semana(1)).toHaveTextContent('2.4 MB · 1 sep')
  expect(semana(1)).toHaveTextContent('Enlace externo · 2 sep')
  expect(
    within(semana(1)).getByRole('link', {
      name: 'Descargar: Presentación de la semana 1',
    }),
  ).toHaveAttribute('target', '_blank')
  expect(semana(2)).toHaveTextContent('7 – 12 sep')
  expect(semana(2)).toHaveTextContent('Semana actual')
  expect(semana(2)).toHaveTextContent('Sin material publicado.')
  expect(semana(3)).toHaveTextContent('Próxima')
  expect(semana(4)).toHaveTextContent('Práctica calificada 1Evaluación')

  // Solo lectura: nada que agregar, editar ni quitar.
  expect(
    screen.queryByRole('button', { name: /Agregar|Editar|Quitar|sílabo/ }),
  ).not.toBeInTheDocument()
})

it('con el semestre pasado de la semana 16, las unidades salen completadas', () => {
  render(
    <MaterialSemanas
      seccion={SECCION_CON_SILABO}
      semanaActual={null}
      docente="Dr. Jorge Villanueva"
    />,
  )
  expect(unidad(/^Unidad 4/)).toHaveTextContent('Completada')
  expect(screen.getByText('Semestre terminado')).toBeInTheDocument()
})

it('los filtros y la búsqueda cambian la lista, con sus conteos', () => {
  pintar()
  const filtros = screen.getByRole('group', { name: 'Tipo de material' })
  expect(
    within(filtros)
      .getAllByRole('button')
      .map((b) => b.textContent),
  ).toEqual(['Todo3', 'Archivos1', 'Enlaces1', 'Grabaciones1'])

  fireEvent.click(within(filtros).getByRole('button', { name: /Enlaces/ }))
  expect(screen.getByText('1 resultado')).toBeInTheDocument()
  expect(screen.getByText('Documentación de React')).toBeInTheDocument()
  expect(screen.queryByText('Clase del 1 de setiembre')).not.toBeInTheDocument()
  expect(screen.queryByRole('listitem', { name: 'Semana 2' })).toBeNull()

  fireEvent.change(screen.getByRole('searchbox', { name: 'Buscar material' }), {
    target: { value: 'nada' },
  })
  expect(
    screen.getByText('Ningún material coincide con la búsqueda.'),
  ).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Quitar filtros' }))
  expect(screen.getByText('Clase del 1 de setiembre')).toBeInTheDocument()
})

it('elegir una semana en la tira abre su unidad y la enfoca', () => {
  pintar()
  fireEvent.click(screen.getByRole('button', { name: /^Semana 7,/ }))
  expect(unidad(/^Unidad 2/)).toHaveAttribute('aria-expanded', 'true')
  expect(semana(7)).toHaveFocus()
})

it('solo lectura: el sílabo se descarga y no hay con qué cambiarlo', () => {
  pintar()
  expect(
    screen.getByRole('link', { name: 'Descargar sílabo' }),
  ).toHaveAttribute('href', SECCION_CON_SILABO.silabo?.url)
  expect(
    screen.queryByRole('button', { name: /Agregar|Editar|Quitar|[Ss]ílabo/ }),
  ).not.toBeInTheDocument()
})

it('solo lectura sin sílabo: lo dice y no hay enlace', () => {
  pintar(SECCION_SIN_SILABO)
  expect(screen.getByText('Sin sílabo publicado')).toBeInTheDocument()
  expect(screen.getByText('Sin subir')).toBeInTheDocument()
  expect(screen.queryByRole('link', { name: /sílabo/ })).not.toBeInTheDocument()
})
