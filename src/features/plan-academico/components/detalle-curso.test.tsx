import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { useState } from 'react'
import { expect, it } from 'vitest'
import { CURSOS } from '../testing/plan'
import { DetalleCurso } from './detalle-curso'

// El enlace a Matrícula es de TanStack Router: va dentro de un router.
function Con({ inicial }: { inicial: string }) {
  const [codigo, setCodigo] = useState(inicial)
  const curso = CURSOS.find((c) => c.codigo === codigo) ?? CURSOS[0]
  return <DetalleCurso curso={curso} cursos={CURSOS} alElegir={setCodigo} />
}
async function montar(inicial: string) {
  const router = createRouter({
    routeTree: createRootRoute({ component: () => <Con inicial={inicial} /> }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  render(<RouterProvider router={router} />)
  await screen.findByRole('heading', { level: 3 })
}

it('aprobado: dice la nota y el periodo', async () => {
  await montar('ISEE301')
  expect(
    screen.getByText('Aprobado con 13 en el periodo 2025B.'),
  ).toBeInTheDocument()
  expect(screen.getByText('Aprobado · 13')).toBeInTheDocument()
})

it('en curso: dice el periodo y no ofrece enlaces', async () => {
  await montar('ISEE501')
  expect(screen.getByText('En curso en 2026B.')).toBeInTheDocument()
  expect(screen.queryByRole('link')).not.toBeInTheDocument()
})

it('habilitado: dice que no falta requisito, qué más exige la matrícula y enlaza', async () => {
  await montar('ISEE304')
  expect(
    screen.getByText(
      /No te falta ningún requisito. Para matricularlo debe ser de tu ciclo o anterior \(o electivo\) y tener sección abierta/,
    ),
  ).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Ir a Matrícula' })).toHaveAttribute(
    'href',
    '/matricula',
  )
})

it('pendiente: dice lo que falta aprobar y avisa si está en curso', async () => {
  await montar('ISEE601')
  expect(
    screen.getByText('Te falta aprobar ISEE503 (en curso).'),
  ).toBeInTheDocument()
})

it('pendiente: sin requisitos en curso, no dice «en curso»', async () => {
  await montar('ISEE705')
  expect(screen.getByText('Te falta aprobar ISEE604.')).toBeInTheDocument()
})

it('«Es requisito de» se arma invirtiendo los requisitos y sus botones cambian de curso', async () => {
  await montar('ISEE306')
  const dep = screen.getByRole('heading', { name: 'Es requisito de' })
    .parentElement as HTMLElement
  expect(within(dep).getAllByRole('button')).toHaveLength(1)
  fireEvent.click(within(dep).getByRole('button', { name: /ISEE406/ }))
  expect(
    screen.getByRole('heading', {
      level: 3,
      name: 'Análisis y Diseño de Sistemas',
    }),
  ).toBeInTheDocument()
  const req = screen.getByRole('heading', { name: 'Requisitos' })
    .parentElement as HTMLElement
  expect(
    within(req).getByRole('button', { name: /ISEE306/ }),
  ).toBeInTheDocument()
})
