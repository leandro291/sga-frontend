import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { HttpResponse, http } from 'msw'
import { expect, it } from 'vitest'
import type { components } from '@/lib/api/schema'
import { server } from '@/testing/server'
import { CursosHabilitados } from './cursos-habilitados'

type Curso = components['schemas']['CursoMatricula']
type Matricula = components['schemas']['Matricula']

const URL_MATRICULA = 'http://localhost:8000/api/v1/matricula'
const T = { tipo: 'T', dia: 1, inicio: '08:00:00', fin: '09:40:00' } as const

function curso(codigo: string, otros: Partial<Curso> = {}): Curso {
  return {
    codigo,
    nombre: `Curso ${codigo}`,
    creditos: 4,
    condicion: 'obligatorio',
    ciclo: 6,
    requisitos: [],
    habilitado: true,
    elegida: null,
    secciones: [],
    ...otros,
  }
}

// Parte de la lista de Alejandra (2027A): 4 elegidos del seed, ISEE605 sin
// marcar, ISEE701 sin prerrequisito e ISEE706 sin secciones en el periodo.
const MATRICULA: Matricula = {
  periodo: '2027A',
  plazo_inicio: '2027-03-15',
  plazo_fin: '2027-03-26',
  plan: 'Plan de estudios 2023',
  sede: 'Callao',
  deuda_pendiente: true,
  numero: '52-1068204',
  estado: 'borrador',
  cursos: [
    ...[601, 602, 603, 604].map((n) =>
      curso(`ISEE${n}`, {
        elegida: n,
        secciones: [
          { id: n, codigo: '01S', ocupados: 1, cupo: 40, bloques: [T] },
        ],
      }),
    ),
    curso('ISEE605', {
      requisitos: [{ codigo: 'ISEE501', aprobado: true }],
      secciones: [
        { id: 6051, codigo: '01S', ocupados: 30, cupo: 30, bloques: [T] },
        { id: 6052, codigo: '02S', ocupados: 18, cupo: 48, bloques: [T] },
      ],
    }),
    curso('ISEE701', {
      ciclo: 7,
      habilitado: false,
      requisitos: [{ codigo: 'ISEE601', aprobado: false }],
    }),
    curso('ISEE706', { ciclo: 7 }),
  ],
}

function montar() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  render(
    <QueryClientProvider client={client}>
      <CursosHabilitados matricula={MATRICULA} />
    </QueryClientProvider>,
  )
  // Escritorio y celular están en el DOM: se prueba la tabla.
  return within(screen.getByRole('table'))
}

const fila = (tabla: ReturnType<typeof montar>, codigo: string) =>
  within(tabla.getByText(codigo).closest('tr') as HTMLElement)

it('marcar ISEE605 guarda las 5 secciones, con la primera con cupo', async () => {
  let enviado: unknown
  server.use(
    http.put(URL_MATRICULA, async ({ request }) => {
      enviado = await request.json()
      return HttpResponse.json(MATRICULA)
    }),
  )
  const tabla = montar()
  const isee605 = fila(tabla, 'ISEE605')
  expect(isee605.getByRole('button', { name: /01S/ })).toBeDisabled()
  fireEvent.click(isee605.getByRole('checkbox'))
  await expect
    .poll(() => enviado)
    .toEqual({
      secciones: [601, 602, 603, 604, 6052],
    })
})

it('cambiar la sección de un curso sin marcar no guarda', () => {
  const tabla = montar()
  const isee605 = fila(tabla, 'ISEE605')
  const boton = isee605.getByRole('button', { name: /02S/ })
  fireEvent.click(boton)
  expect(boton).toHaveAttribute('aria-pressed', 'true')
  // Guardando, todas las casillas se desactivan.
  expect(isee605.getByRole('checkbox')).toBeEnabled()
})

it('ISEE701 sin prerrequisito: casilla desactivada y candado', () => {
  const isee701 = fila(montar(), 'ISEE701')
  expect(isee701.getByRole('checkbox')).toBeDisabled()
  expect(isee701.getByText('Prerrequisito pendiente')).toBeInTheDocument()
  expect(isee701.getByText('Sin secciones para ti')).toBeInTheDocument()
  expect(isee701.getByText('Requiere ISEE601, pendiente')).toBeInTheDocument()
})

it('ISEE706 habilitado sin secciones: chip «Sin secciones», sin candado', () => {
  const isee706 = fila(montar(), 'ISEE706')
  expect(isee706.getByRole('checkbox')).toBeDisabled()
  expect(isee706.getByText('Sin secciones')).toBeInTheDocument()
  expect(isee706.queryByText('Prerrequisito pendiente')).not.toBeInTheDocument()
})

it('un 422 al guardar muestra el aviso con el detail', async () => {
  server.use(
    http.put(URL_MATRICULA, () =>
      HttpResponse.json(
        { detail: 'Esa sección no está disponible para ti.' },
        { status: 422 },
      ),
    ),
  )
  const tabla = montar()
  fireEvent.click(fila(tabla, 'ISEE601').getByRole('checkbox'))
  const aviso = await screen.findByRole('alert')
  expect(aviso).toHaveTextContent('No se pudo guardar la matrícula')
  expect(aviso).toHaveTextContent('Esa sección no está disponible para ti.')
})
