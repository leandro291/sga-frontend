import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { useState } from 'react'
import { expect, it } from 'vitest'
import { EN_CURSO, FINALIZADO, PERIODOS } from '../testing/cursos'
import { MisCursos } from './mis-cursos'

// Escritorio (tabla) y celular (tarjetas) están los dos en el DOM; los separa el CSS.
function Pantalla({ periodos = PERIODOS }) {
  const [codigo, setCodigo] = useState(periodos[0].codigo)
  const elegido = periodos.find((p) => p.codigo === codigo) ?? periodos[0]
  return (
    <MisCursos periodos={periodos} elegido={elegido} alElegir={setCodigo} />
  )
}

// Los enlaces son de TanStack Router: se monta dentro de un router de una sola ruta.
async function pintar(periodos = PERIODOS) {
  const router = createRouter({
    routeTree: createRootRoute({
      component: () => <Pantalla periodos={periodos} />,
    }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  render(<RouterProvider router={router} />)
  await screen.findByRole('combobox')
}

const selector = () => screen.getByRole('combobox', { name: 'Periodo' })
const volver = () =>
  screen.queryByRole('button', { name: 'Volver al periodo actual' })
const fila = (curso: string) =>
  screen.getByRole('row', { name: new RegExp(curso) })
const tarjeta = (curso: string) => screen.getByRole('article', { name: curso })

it('pinta los datos de cada curso, con horario, aula y grupo', async () => {
  await pintar()
  expect(
    screen.getByRole('heading', { name: 'Mis cursos · 2' }),
  ).toBeInTheDocument()
  expect(
    screen.getByText('2 cursos · 31 ago – 19 dic 2026'),
  ).toBeInTheDocument()
  const web = fila('ISEE503')
  for (const texto of [
    '01S',
    '31-08-2026 – 19-12-2026',
    'Ing. Rosa Huamaní',
    '(T) Lun 13:50 a 15:30 · Aula 301',
    '(L) Mié 08:00 a 11:20 · Lab. de Cómputo 2 · 90G',
    'En curso',
  ])
    expect(web).toHaveTextContent(texto)
  expect(tarjeta('Programación Web II')).toHaveTextContent(
    'Lab. de Cómputo 2 · 90G',
  )
})

it('el enlace al aula virtual solo sale donde lo hay y abre otra pestaña', async () => {
  await pintar()
  for (const contenedor of [fila('ISEE503'), tarjeta('Programación Web II')]) {
    const enlace = within(contenedor).getByRole('link', {
      name: 'Entrar al aula virtual',
    })
    expect(enlace).toHaveAttribute('href', EN_CURSO.cursos[0].enlace_clase)
    expect(enlace).toHaveAttribute('target', '_blank')
    expect(enlace).toHaveAttribute('rel', 'noopener noreferrer')
  }
  for (const contenedor of [fila('ISEE504'), tarjeta('Sistemas Digitales')]) {
    expect(
      within(contenedor).queryByRole('link', {
        name: 'Entrar al aula virtual',
      }),
    ).not.toBeInTheDocument()
    expect(contenedor).toHaveTextContent('Sin enlace')
    // Curso sin horario.
    expect(contenedor).toHaveTextContent('—')
  }
})

it('abre en el periodo actual, marcado en el desplegable', async () => {
  await pintar()
  expect(selector()).toHaveValue('2026B')
  expect(screen.getAllByRole('option').map((o) => o.textContent)).toStrictEqual(
    ['2026B · Actual', '2026A · Finalizado'],
  )
  // Sin etiqueta junto al desplegable: basta con la opción.
  expect(screen.queryByText('Actual')).not.toBeInTheDocument()
  expect(screen.queryByText('Periodo pasado')).not.toBeInTheDocument()
  expect(volver()).not.toBeInTheDocument()
})

it('un periodo pasado se marca como tal y permite volver al actual', async () => {
  await pintar()
  fireEvent.change(selector(), { target: { value: '2026A' } })
  expect(screen.getByText('Periodo pasado')).toBeInTheDocument()
  expect(
    screen.getByRole('heading', { name: 'Mis cursos · 1' }),
  ).toBeInTheDocument()
  expect(fila('ISEE402')).toHaveTextContent('Finalizado')
  expect(fila('ISEE402')).toHaveTextContent('(P) Sáb 09:40 a 11:20 · Aula 108')
  expect(screen.queryByText('Programación Web II')).not.toBeInTheDocument()

  fireEvent.click(screen.getByRole('button', { name: /Volver al periodo/ }))
  expect(selector()).toHaveValue('2026B')
  expect(selector()).toHaveFocus()
  expect(volver()).not.toBeInTheDocument()
  expect(fila('ISEE503')).toHaveTextContent('En curso')
})

it('sin periodo en curso no ofrece volver a él; el rango cruza de año', async () => {
  await pintar([{ ...FINALIZADO, inicio: '2025-12-29', fin: '2026-04-10' }])
  expect(screen.getByText('Periodo pasado')).toBeInTheDocument()
  expect(volver()).not.toBeInTheDocument()
  expect(
    screen.getByText('1 curso · 29 dic 2025 – 10 abr 2026'),
  ).toBeInTheDocument()
})

it('cada curso del periodo en curso enlaza a su sílabo y material', async () => {
  await pintar()
  for (const [codigo, nombre] of [
    ['ISEE503', 'Programación Web II'],
    ['ISEE504', 'Sistemas Digitales'],
  ])
    for (const contenedor of [fila(codigo), tarjeta(nombre)])
      expect(
        within(contenedor).getByRole('link', {
          name: `Sílabo y material de ${nombre}`,
        }),
      ).toHaveAttribute('href', `/material?curso=${codigo}`)
  // En la tabla, el nombre del curso también abre su material.
  expect(
    within(fila('ISEE503')).getByRole('link', {
      name: 'ISEE503 · Programación Web II',
    }),
  ).toHaveAttribute('href', '/material?curso=ISEE503')
})

it('cada curso del periodo en curso enlaza a su asistencia', async () => {
  await pintar()
  for (const [codigo, nombre] of [
    ['ISEE503', 'Programación Web II'],
    ['ISEE504', 'Sistemas Digitales'],
  ])
    for (const contenedor of [fila(codigo), tarjeta(nombre)])
      expect(
        within(contenedor).getByRole('link', {
          name: `Asistencia de ${nombre}`,
        }),
      ).toHaveAttribute('href', `/asistencia?curso=${codigo}`)
})

it('en un periodo pasado ningún curso enlaza al material', async () => {
  await pintar()
  fireEvent.change(selector(), { target: { value: '2026A' } })
  expect(fila('ISEE402')).toBeInTheDocument()
  expect(
    screen.queryByRole('link', {
      name: /ISEE402|Sílabo y material|Asistencia/,
    }),
  ).not.toBeInTheDocument()
})

it('enlaza a las notas de cada curso, en el periodo actual y en uno pasado', async () => {
  await pintar()
  for (const [codigo, nombre] of [
    ['ISEE503', 'Programación Web II'],
    ['ISEE504', 'Sistemas Digitales'],
  ])
    for (const contenedor of [fila(codigo), tarjeta(nombre)])
      expect(
        within(contenedor).getByRole('link', { name: `Notas de ${nombre}` }),
      ).toHaveAttribute('href', `/calificaciones?periodo=2026B&curso=${codigo}`)

  fireEvent.change(selector(), { target: { value: '2026A' } })
  for (const contenedor of [fila('ISEE402'), tarjeta('Base de Datos II')])
    expect(
      within(contenedor).getByRole('link', {
        name: 'Notas de Base de Datos II',
      }),
    ).toHaveAttribute('href', '/calificaciones?periodo=2026A&curso=ISEE402')
})
