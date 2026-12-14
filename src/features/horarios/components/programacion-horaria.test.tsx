import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { CURSOS, FECHA, HORA } from '../testing/horario'
import { ProgramacionHoraria } from './programacion-horaria'

// Escritorio (grilla y panel) y celular (lista del día) están los dos en el DOM.
// El enlace al material es de TanStack Router: va dentro de un router.
async function montar(inicio?: string) {
  const router = createRouter({
    routeTree: createRootRoute({
      component: () => (
        <ProgramacionHoraria
          periodo="2026B"
          alumno="Alejandra Quispe Rojas"
          cursos={CURSOS}
          fecha={FECHA}
          hora={HORA}
          inicio={inicio}
        />
      ),
    }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  render(<RouterProvider router={router} />)
  await screen.findByRole('complementary')
}
// La hoja impresa: título, alumno y su propia lista, sin botones.
const hoja = () =>
  screen.getByRole('heading', { name: 'Programación Horaria · 2026B' })
    .parentElement as HTMLElement
const panel = () =>
  screen.getByRole('complementary', { name: 'Detalle de la clase' })

it('para imprimir deja una hoja con el periodo, el alumno y todas las clases', async () => {
  await montar()
  expect(hoja()).toHaveClass('hidden', 'print:block')
  expect(hoja()).toHaveTextContent('Alejandra Quispe Rojas')
  expect(within(hoja()).getAllByRole('row')).toHaveLength(4)
  expect(within(hoja()).queryByRole('button')).not.toBeInTheDocument()
})

it('muestra la semana actual con «Ahora» y «Terminada», y abre en la clase en curso', async () => {
  await montar()
  expect(
    screen.getByText('Semana del 30 de noviembre al 5 de diciembre de 2026'),
  ).toBeInTheDocument()
  // Una vez en la grilla y otra en la lista del celular, que abre en hoy.
  expect(screen.getAllByText('Ahora')).toHaveLength(2)
  expect(screen.getAllByText('Terminada')).toHaveLength(2)

  expect(panel()).toHaveTextContent('ISEE504 · (P) Práctica')
  expect(panel()).toHaveTextContent('(P) Jue 09:40 a 13:00')
  expect(panel()).toHaveTextContent('(T) Jue 08:00 a 09:40 · Aula 302')
  expect(within(panel()).getByText('Sin enlace')).toBeInTheDocument()
  expect(
    within(panel()).getByRole('link', { name: 'Ver sílabo y material' }),
  ).toHaveAttribute('href', '/material?curso=ISEE504')
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})

it('periodo sin empezar: muestra su primera semana, sin «hoy», «Ahora» ni «Terminada»', async () => {
  await montar('2027-03-29')
  expect(
    screen.getByText('Semana del 29 de marzo al 3 de abril de 2027'),
  ).toBeInTheDocument()
  expect(screen.queryByText('Ahora')).not.toBeInTheDocument()
  expect(screen.queryByText('Terminada')).not.toBeInTheDocument()
  expect(screen.queryByText(/· hoy/)).not.toBeInTheDocument()
})

it('desde 1280 px, elegir una clase cambia el panel sin abrir la hoja', async () => {
  vi.stubGlobal('matchMedia', (consulta: string) => ({
    matches: consulta === '(min-width: 80rem)',
  }))
  await montar()
  fireEvent.click(screen.getByRole('button', { name: /^Programación Web II/ }))

  expect(panel()).toHaveTextContent('ISEE503 · (L) Laboratorio')
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  vi.unstubAllGlobals()
})

it('por debajo, elegir una clase cambia el detalle y abre la hoja', async () => {
  await montar()
  fireEvent.click(screen.getByRole('button', { name: /^Programación Web II/ }))

  const dialogo = screen.getByRole('dialog', { name: 'Programación Web II' })
  for (const detalle of [panel(), dialogo]) {
    expect(detalle).toHaveTextContent('ISEE503 · (L) Laboratorio')
    expect(detalle).toHaveTextContent('Lab. de Cómputo 2 · 90G')
    const aula = within(detalle).getByRole('link', {
      name: 'Entrar al aula virtual',
    })
    expect(aula).toHaveAttribute('href', 'https://meet.google.com/abc-defg-hij')
    expect(aula).toHaveAttribute('target', '_blank')
    expect(
      within(detalle).getByRole('link', { name: 'Ver sílabo y material' }),
    ).toHaveAttribute('href', '/material?curso=ISEE503')
  }

  fireEvent.click(within(dialogo).getByRole('button', { name: 'Cerrar' }))
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})

it('cambia a «Lista», con las mismas clases por día y hora, y el detalle sigue', async () => {
  await montar()
  // Antes de cambiar, la única tabla es la de la hoja impresa.
  expect(screen.getAllByRole('table')).toHaveLength(1)
  fireEvent.click(screen.getByRole('button', { name: 'Lista' }))
  expect(screen.getByRole('button', { name: 'Lista' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )

  const semana = screen.getByRole('region', { name: 'Horario de la semana' })
  const [, ...filas] = within(within(semana).getByRole('table')).getAllByRole(
    'row',
  )
  expect(filas).toHaveLength(3)
  expect(filas[0]).toHaveTextContent(
    'ISEE503 · Programación Web II01S90G(L) Mié 08:00 a 11:20Lab. de Cómputo 2Ing. Rosa Huamaní',
  )
  expect(filas[1]).toHaveTextContent('(T) Jue 08:00 a 09:40')
  expect(filas[2]).toHaveTextContent('(P) Jue 09:40 a 13:00')

  fireEvent.click(
    within(filas[0]).getByRole('button', {
      name: 'ISEE503 · Programación Web II',
    }),
  )
  expect(panel()).toHaveTextContent('ISEE503 · (L) Laboratorio')
})
