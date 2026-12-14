import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, expect, it, vi } from 'vitest'
import {
  BASE_DATOS,
  CALIFICACIONES,
  type Periodo,
  pendiente,
  vencida,
} from '../testing/calificaciones'
import { Calificaciones } from './calificaciones'

afterEach(() => vi.restoreAllMocks())

// Escritorio (tabla y detalle) y celular (tarjetas) están los dos en el DOM; los separa el CSS.
function Pantalla({ periodos }: { periodos: Periodo[] }) {
  const [periodo, setPeriodo] = useState(periodos[0].periodo)
  const [codigo, setCodigo] = useState<string>()
  const elegido = periodos.find((p) => p.periodo === periodo) ?? periodos[0]
  const curso =
    elegido.cursos.find((c) => c.codigo === codigo) ?? elegido.cursos[0]
  return (
    <Calificaciones
      periodos={periodos}
      elegido={elegido}
      curso={curso}
      alElegirPeriodo={(p) => {
        setPeriodo(p)
        setCodigo(undefined)
      }}
      alElegirCurso={setCodigo}
    />
  )
}

// Los enlaces son de TanStack Router: se monta dentro de un router de una sola ruta.
async function pintar(periodos = CALIFICACIONES.periodos) {
  const router = createRouter({
    routeTree: createRootRoute({
      component: () => <Pantalla periodos={periodos} />,
    }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  render(<RouterProvider router={router} />)
  await screen.findByRole('combobox')
}

const fila = (curso: string) =>
  screen.getByRole('row', { name: new RegExp(curso) })
const tarjeta = (curso: string) => screen.getByRole('article', { name: curso })
const celdas = (f: HTMLElement) =>
  within(f)
    .getAllByRole('cell')
    .map((c) => c.textContent)

it('pinta U1–U4 y el promedio; bajo 11 en rojo con texto de lector; promedio nulo es «—»', async () => {
  await pintar()
  // ISEE504: U2 = 8 (desaprobatoria); U4 pendiente; sin promedio.
  expect(celdas(fila('ISEE504'))).toStrictEqual([
    'ISEE504 · Sistemas Digitales',
    '02S',
    'Dr. Jorge Villanueva',
    '13',
    '08 desaprobatoria',
    '12',
    '— pendiente',
    '— sin nota final todavía',
  ])
  const baja = within(fila('ISEE504')).getByText('08')
  expect(baja).toHaveClass('text-peligro')
  expect(within(fila('ISEE504')).getByText('13')).toHaveClass(
    'text-nota-aprobada',
  )
  // En la tarjeta del celular también.
  expect(within(tarjeta('Sistemas Digitales')).getByText('08')).toHaveClass(
    'text-peligro',
  )
  expect(tarjeta('Sistemas Digitales')).toHaveTextContent(
    'PROM FINAL— sin nota final todavía',
  )
})

it('una unidad a medias sale en «—» y sus notas sueltas bajo las casillas', async () => {
  const [en_curso, ...resto] = CALIFICACIONES.periodos
  const base = en_curso.cursos[0]
  const web = {
    ...base,
    // U2 vencida con huecos y U4 vigente, con dos evaluaciones cada una.
    unidades: [
      vencida(1, 16, '2026-10-02'),
      vencida(2, null, '2026-10-30'),
      vencida(3, 17, '2026-11-27'),
      pendiente(4),
    ],
    evaluaciones: [
      base.evaluaciones[0],
      { ...base.evaluaciones[1], nota: 14 },
      { ...base.evaluaciones[1], codigo: 'EP', nota: null },
      base.evaluaciones[2],
      { ...base.evaluaciones[3], nota: 9 },
      { ...base.evaluaciones[3], codigo: 'EF' },
    ],
  }
  await pintar([{ ...en_curso, cursos: [web] }, ...resto])
  expect(celdas(fila('ISEE503')).slice(3, 7)).toStrictEqual([
    '16',
    '— sin nota',
    '17',
    '— pendiente',
  ])
  const sueltas = within(tarjeta('Programación Web II')).getAllByRole(
    'listitem',
  )
  expect(sueltas.map((l) => l.textContent)).toStrictEqual([
    'P1U2 14',
    'P1U4 09 desaprobatoria',
  ])
})

it('elige periodo y curso: cambia la tabla y el detalle', async () => {
  await pintar()
  const selector = screen.getByRole('combobox', { name: 'Periodo' })
  expect(selector).toHaveValue('2026B')
  // Escritorio y celular: el título lleva el número de cursos del periodo.
  expect(
    screen.getAllByRole('heading', { name: 'Mis secciones · 2' }),
  ).toHaveLength(2)
  expect(fila('ISEE503')).toHaveAttribute('aria-current', 'true')
  expect(
    screen.getByRole('heading', {
      name: 'Calificaciones · ISEE503 Programación Web II',
    }),
  ).toBeInTheDocument()

  fireEvent.click(
    within(fila('ISEE504')).getByRole('button', { name: /Sistemas Digitales/ }),
  )
  expect(fila('ISEE504')).toHaveAttribute('aria-current', 'true')
  expect(fila('ISEE503')).not.toHaveAttribute('aria-current')
  expect(
    screen.getByRole('heading', {
      name: 'Calificaciones · ISEE504 Sistemas Digitales',
    }),
  ).toBeInTheDocument()

  fireEvent.change(selector, { target: { value: '2026A' } })
  expect(screen.getByText('Periodo pasado')).toBeInTheDocument()
  expect(
    screen.getAllByRole('heading', { name: 'Mis secciones · 1' }),
  ).toHaveLength(2)
  expect(screen.queryByText('Programación Web II')).not.toBeInTheDocument()
  expect(celdas(fila(BASE_DATOS.codigo)).slice(3)).toStrictEqual([
    '14',
    '12',
    '15',
    '09 desaprobatoria',
    '13',
  ])

  fireEvent.click(screen.getByRole('button', { name: /Volver al periodo/ }))
  expect(selector).toHaveValue('2026B')
  expect(selector).toHaveFocus()
})

it('el botón del curso se estira sobre toda la fila y conserva su nombre accesible', async () => {
  await pintar()
  const f = fila('ISEE504')
  // Un solo botón por fila: no hay otro control que la capa estirada pueda tapar.
  const boton = within(f).getByRole('button', {
    name: 'ISEE504 · Sistemas Digitales',
  })
  expect(within(f).getAllByRole('button')).toHaveLength(1)
  // jsdom no hace pruebas de impacto: el clic real en otra celda y el foco se vieron en Chromium.
  expect(boton).toHaveAttribute('type', 'button')
  expect(boton).toHaveClass('after:absolute', 'after:inset-0')
  expect(f).toHaveClass('relative', 'hover:bg-accion-suave')
  // La fila elegida no cambia al pasar el ratón: sigue marcada.
  expect(fila('ISEE503')).toHaveClass('bg-dorado-suave')
  expect(fila('ISEE503')).not.toHaveClass('hover:bg-accion-suave')
})

it('imprime', async () => {
  const imprimir = vi.spyOn(window, 'print').mockImplementation(() => {})
  await pintar()
  fireEvent.click(screen.getByRole('button', { name: 'Imprimir' }))
  expect(imprimir).toHaveBeenCalledOnce()
  // La banda y el selector se ocultan al imprimir: la hoja lleva el periodo aparte.
  expect(screen.getByText('Periodo 2026B')).toHaveClass('print:block')
})
