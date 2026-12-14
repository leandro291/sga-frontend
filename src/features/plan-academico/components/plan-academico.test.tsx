import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { HttpResponse, http } from 'msw'
import { expect, it, vi } from 'vitest'
import { server } from '@/testing/server'
import {
  PLAN,
  PLAN_2026,
  type PlanAcademico,
  URL_PLAN_2026,
} from '../testing/plan'
import { PlanAcademico as Plan } from './plan-academico'

vi.mock('@clerk/react', () => ({ useAuth: () => ({ userId: 'user_1' }) }))

// El detalle del curso lleva un enlace de TanStack Router: va dentro de un router.
async function montar(
  plan: PlanAcademico = PLAN,
  otro?: PlanAcademico['planes'][number],
) {
  const router = createRouter({
    routeTree: createRootRoute({
      component: () => <Plan plan={plan} otro={otro} />,
    }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  render(
    <QueryClientProvider client={new QueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
  await screen.findByRole(otro ? 'link' : 'tablist', {
    name: otro ? 'Volver a tu plan' : undefined,
  })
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

it('otro plan: sus cursos y el detalle, sin estado, resumen ni equivalencias', async () => {
  server.use(http.get(URL_PLAN_2026, () => HttpResponse.json(PLAN_2026)))
  await montar(PLAN, PLAN.planes[2])

  expect(screen.getByRole('status')).toHaveTextContent('Cargando')
  await screen.findByRole('tab', { name: 'Cursos del plan (2)' })
  expect(screen.getAllByRole('tab')).toHaveLength(1)
  expect(
    screen.getByText(/^Estás viendo el Plan de estudios 2026/),
  ).toBeVisible()
  expect(screen.queryByText('Ciclo actual')).not.toBeInTheDocument()
  const tabla = screen.getByRole('region', {
    name: 'Cursos del plan por ciclo',
  })
  expect(
    within(tabla).queryByRole('columnheader', { name: 'Estado' }),
  ).not.toBeInTheDocument()
  expect(
    within(tabla).getByRole('button', { name: /Ciclo 01/ }),
  ).toHaveTextContent('1 curso · 4 créditos')
  expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent(
    'Matemática Básica',
  )
  const panel = screen.getByRole('complementary')
  expect(panel).toHaveTextContent('Es requisito de')
  expect(panel).toHaveTextContent('CA-201')
  expect(panel).not.toHaveTextContent(/Aprobado|Falta requisito|Matrícula/)
})

it('otro plan: si falla avisa y reintenta; sin cursos lo dice', async () => {
  server.use(
    http.get(URL_PLAN_2026, () => HttpResponse.json({}, { status: 500 })),
  )
  await montar(PLAN, PLAN.planes[2])
  expect(
    await screen.findByText('No se pudo cargar el plan.'),
  ).toBeInTheDocument()
  // La tabla de planes sigue usable.
  expect(
    screen.getByRole('link', { name: 'Plan de estudios 2019' }),
  ).toBeInTheDocument()

  server.use(
    http.get(URL_PLAN_2026, () =>
      HttpResponse.json({ ciclos: [], cursos: [] }),
    ),
  )
  fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }))
  expect(
    await screen.findByText('Este plan aún no tiene cursos.'),
  ).toBeInTheDocument()
})
