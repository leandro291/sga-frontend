import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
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

vi.mock('@clerk/react', () => ({ useAuth: () => ({ userId: 'user_1' }) }))

// El detalle del curso lleva un enlace de TanStack Router: va dentro de un router.
async function montar(plan: PlanAcademico) {
  const router = createRouter({
    routeTree: createRootRoute({ component: () => <Plan plan={plan} /> }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  render(
    <QueryClientProvider client={new QueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
  await screen.findByRole('tablist')
}
const fila = (codigo: string) =>
  within(screen.getByRole('region', { name: 'Equivalencias con el plan 2026' }))
    .getByText(codigo, { selector: 'span' })
    .closest('tr') as HTMLElement

it('la pestaña muestra las equivalencias con su conteo y «Tu situación» sale del estado', async () => {
  await montar(PLAN)
  fireEvent.click(
    screen.getByRole('tab', { name: 'Equivalencias con el plan 2026 (66)' }),
  )
  expect(fila('ISEE404')).toHaveTextContent('EL-301 · Electrónica Digital')
  expect(fila('ISEE404')).toHaveTextContent('Por contenido')
  expect(fila('ISEE404')).toHaveTextContent('Aprobado')
  expect(fila('ISEE504')).toHaveTextContent('EL-301')
  expect(fila('ISEE504')).toHaveTextContent('En curso')
  expect(fila('ISEE601')).toHaveTextContent('Por llevar')
  expect(fila('ISEG101')).toHaveTextContent('Directa')
  expect(fila('ISEG206')).toHaveTextContent('Sin equivalencia')
  expect(fila('ISEG206')).toHaveTextContent('Sin equivalente en el plan 2026')
})

it('sin equivalencias la pestaña no sale', async () => {
  await montar({ ...PLAN, equivalencias: null })
  expect(
    screen.queryByRole('tab', { name: /Equivalencias/ }),
  ).not.toBeInTheDocument()
  expect(
    screen.getByRole('tab', { name: 'Cursos del plan (66)' }),
  ).toBeInTheDocument()
})
