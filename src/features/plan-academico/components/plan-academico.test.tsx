import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { PLAN, type PlanAcademico } from '../testing/plan'
import { PlanAcademico as Plan } from './plan-academico'

// El detalle del curso lleva un enlace de TanStack Router: va dentro de un router.
async function montar(plan: PlanAcademico = PLAN) {
  const router = createRouter({
    routeTree: createRootRoute({ component: () => <Plan plan={plan} /> }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  render(<RouterProvider router={router} />)
  await screen.findByRole('tablist')
}
const pestana = (nombre: RegExp) => screen.getByRole('tab', { name: nombre })

it('las pestañas cambian con flechas, Inicio y Fin sin desplazar la página', async () => {
  await montar()
  const cursos = pestana(/^Cursos del plan/)
  const equivalencias = pestana(/^Equivalencias/)

  expect(fireEvent.keyDown(cursos, { key: 'ArrowRight' })).toBe(false)
  expect(equivalencias).toHaveAttribute('aria-selected', 'true')
  expect(equivalencias).toHaveFocus()

  expect(fireEvent.keyDown(equivalencias, { key: 'ArrowRight' })).toBe(false)
  expect(cursos).toHaveAttribute('aria-selected', 'true')

  expect(fireEvent.keyDown(cursos, { key: 'ArrowLeft' })).toBe(false)
  expect(equivalencias).toHaveAttribute('aria-selected', 'true')

  expect(fireEvent.keyDown(equivalencias, { key: 'Home' })).toBe(false)
  expect(cursos).toHaveFocus()
  expect(fireEvent.keyDown(cursos, { key: 'End' })).toBe(false)
  expect(equivalencias).toHaveFocus()

  // Otras teclas siguen su curso normal.
  expect(fireEvent.keyDown(equivalencias, { key: 'a' })).toBe(true)
  expect(equivalencias).toHaveAttribute('aria-selected', 'true')
})

it('bajo 1280 px, elegir un curso abre la hoja y «Cerrar» la cierra', async () => {
  await montar()
  fireEvent.click(screen.getByRole('button', { name: 'Programación Web II' }))

  const hoja = screen.getByRole('dialog', { name: /Programación Web II/ })
  fireEvent.click(within(hoja).getByRole('button', { name: 'Cerrar' }))
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})

it('desde 1280 px, elegir un curso solo cambia el panel', async () => {
  vi.stubGlobal('matchMedia', (consulta: string) => ({
    matches: consulta === '(min-width: 80rem)',
  }))
  await montar()
  fireEvent.click(screen.getByRole('button', { name: 'Programación Web II' }))

  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  vi.unstubAllGlobals()
})

it('sin ciclo actual: muestra «—» y abre el curso del primer ciclo', async () => {
  await montar({
    ...PLAN,
    estudiante: { ...PLAN.estudiante, ciclo_actual: null },
  })
  expect(screen.getByText('Ciclo actual').nextElementSibling).toHaveTextContent(
    '—',
  )
  expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent(
    'Matemática Básica',
  )
})
