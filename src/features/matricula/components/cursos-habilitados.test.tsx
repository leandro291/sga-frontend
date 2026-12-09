import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { HttpResponse, http } from 'msw'
import { expect, it } from 'vitest'
import type { components } from '@/lib/api/schema'
import { server } from '@/testing/server'
import { CursosHabilitados } from './cursos-habilitados'

type Curso = components['schemas']['CursoMatricula']
type Matricula = components['schemas']['Matricula']
type Bloque = components['schemas']['Bloque']

const URL_MATRICULA = 'http://localhost:8000/api/v1/matricula'
const T: Bloque = { tipo: 'T', dia: 1, inicio: '08:00:00', fin: '09:40:00' }
const L: Bloque = { tipo: 'L', dia: 3, inicio: '13:50:00', fin: '17:10:00' }
const P: Bloque = { tipo: 'P', dia: 4, inicio: '09:40:00', fin: '11:20:00' }

function curso(codigo: string, otros: Partial<Curso> = {}): Curso {
  return {
    codigo,
    nombre: `Curso ${codigo}`,
    creditos: 4,
    condicion: 'obligatorio',
    ciclo: 6,
    requisitos: [],
    elegida: null,
    secciones: [],
    ...otros,
  }
}

const grupo = (id: number, codigo: string, libres: number, bloque = L) => ({
  id,
  codigo,
  libres,
  cupo: 11,
  bloques: [bloque],
})

// Parte de la lista de Alejandra (2027A): 4 elegidos del seed, ISEE605 sin
// marcar con grupos de práctica e ISEE6E1 lleno.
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
    curso('ISEE601', {
      elegida: { seccion: 6011, grupo: 6111 },
      secciones: [
        {
          id: 6011,
          codigo: '01S',
          libres: 21,
          cupo: 22,
          bloques: [T],
          grupos: [grupo(6111, '90G', 10), grupo(6112, '91G', 11)],
        },
        {
          id: 6012,
          codigo: '02S',
          libres: 22,
          cupo: 22,
          bloques: [T],
          grupos: [grupo(6121, '90G', 0), grupo(6122, '91G', 11)],
        },
      ],
    }),
    curso('ISEE602', {
      elegida: { seccion: 6022, grupo: null },
      secciones: [
        {
          id: 6021,
          codigo: '01S',
          libres: 22,
          cupo: 22,
          bloques: [T],
          grupos: [grupo(6211, '90G', 11, P), grupo(6212, '91G', 11, P)],
        },
        {
          id: 6022,
          codigo: '02S',
          libres: 21,
          cupo: 22,
          bloques: [T, P],
          grupos: [],
        },
      ],
    }),
    ...[603, 604].map((n) =>
      curso(`ISEE${n}`, {
        elegida: { seccion: n, grupo: n * 10 },
        secciones: [
          {
            id: n,
            codigo: '01S',
            libres: 21,
            cupo: 22,
            bloques: [T],
            grupos: [grupo(n * 10, '90G', 10)],
          },
        ],
      }),
    ),
    curso('ISEE605', {
      requisitos: [{ codigo: 'ISEE501', aprobado: true }],
      secciones: [
        {
          id: 6051,
          codigo: '01S',
          libres: 20,
          cupo: 22,
          bloques: [T],
          grupos: [grupo(6511, '90G', 9, P), grupo(6512, '91G', 11, P)],
        },
        {
          id: 6052,
          codigo: '02S',
          libres: 18,
          cupo: 22,
          bloques: [T, P],
          grupos: [],
        },
      ],
    }),
    curso('ISEE6E1', {
      condicion: 'electivo',
      secciones: [
        {
          id: 6061,
          codigo: '01S',
          libres: 0,
          cupo: 22,
          bloques: [T],
          grupos: [],
        },
      ],
    }),
  ],
}

function montar(matricula = MATRICULA) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  render(
    <QueryClientProvider client={client}>
      <CursosHabilitados matricula={matricula} />
    </QueryClientProvider>,
  )
  // Escritorio y celular están en el DOM: se prueba la tabla.
  return within(screen.getByRole('table'))
}

const tr = (tabla: ReturnType<typeof montar>, codigo: string) =>
  tabla.getByText(codigo).closest('tr') as HTMLElement
const fila = (tabla: ReturnType<typeof montar>, codigo: string) =>
  within(tr(tabla, codigo))
// La última celda de la fila: «Cupos libres».
const cupos = (tabla: ReturnType<typeof montar>, codigo: string) =>
  within(tr(tabla, codigo).lastElementChild as HTMLElement)

it('marcar ISEE605 guarda los 4 pares del seed más 01S y 90G', async () => {
  let enviado: unknown
  server.use(
    http.put(URL_MATRICULA, async ({ request }) => {
      enviado = await request.json()
      return HttpResponse.json(MATRICULA)
    }),
  )
  fireEvent.click(fila(montar(), 'ISEE605').getByRole('checkbox'))
  await expect
    .poll(() => enviado)
    .toEqual({
      secciones: [
        { seccion: 6011, grupo: 6111 },
        { seccion: 6022, grupo: null },
        { seccion: 603, grupo: 6030 },
        { seccion: 604, grupo: 6040 },
        { seccion: 6051, grupo: 6511 },
      ],
    })
})

it('«Cupos libres»: la sección elegida, la suma sin marcar y lleno', () => {
  const tabla = montar()
  expect(cupos(tabla, 'ISEE601').getByText('21/22')).toBeInTheDocument()
  expect(cupos(tabla, 'ISEE605').getByText('38/44')).toBeInTheDocument()
  const isee6e1 = cupos(tabla, 'ISEE6E1')
  expect(isee6e1.getByText('0 cupos libres de 22')).toBeInTheDocument()
  expect(isee6e1.getByText('0/22').parentElement).toHaveClass('bg-atenuado')
  expect(fila(tabla, 'ISEE6E1').getByRole('checkbox')).toBeDisabled()
})

// Abre el submenú de un curso de la tabla y devuelve su contenido.
function abrir(tabla: ReturnType<typeof montar>, codigo: string) {
  const details = tr(tabla, codigo).querySelector('details') as HTMLElement
  fireEvent.click(details.querySelector('summary') as HTMLElement)
  expect(details).toHaveAttribute('open')
  return within(details)
}

it('el submenú de ISEE601 muestra sus secciones con grupos', () => {
  const tabla = montar()
  expect(fila(tabla, 'ISEE601').getByText('01S · 90G')).toBeInTheDocument()
  const menu = abrir(tabla, 'ISEE601')
  const s01 = within(menu.getByRole('group', { name: /^01S/ }))
  expect(s01.getByRole('radio', { name: /90G/ })).toBeChecked()
  expect(s01.getByRole('radio', { name: /91G/ })).toBeEnabled()
  const s02 = within(menu.getByRole('group', { name: /^02S/ }))
  // 02S 90G está lleno.
  expect(s02.getByRole('radio', { name: /90G/ })).toBeDisabled()
  expect(s02.getByRole('radio', { name: /91G/ })).toBeEnabled()
})

it('ISEE602: 01S con grupos de práctica y 02S sin grupos', () => {
  const menu = abrir(montar(), 'ISEE602')
  const s01 = within(menu.getByRole('group', { name: /^01S/ }))
  expect(s01.getAllByRole('radio')).toHaveLength(2)
  expect(s01.getByRole('radio', { name: /90G.*Práctica/ })).toBeInTheDocument()
  const s02 = within(menu.getByRole('group', { name: /^02S/ }))
  expect(s02.getByRole('radio', { name: 'Elegir 02S' })).toBeChecked()
})

it('elegir 91G en ISEE601 guarda y, mientras, los radios no cambian', async () => {
  let enviado: unknown
  let soltar = () => {}
  const espera = new Promise<void>((r) => {
    soltar = r
  })
  server.use(
    http.put(URL_MATRICULA, async ({ request }) => {
      enviado = await request.json()
      await espera
      return HttpResponse.json(MATRICULA)
    }),
  )
  const menu = abrir(montar(), 'ISEE601')
  const g91 = menu.getAllByRole('radio', { name: /91G/ })[0]
  fireEvent.click(g91)
  await expect.poll(() => g91.getAttribute('aria-disabled')).toBe('true')
  // Guardando, otro clic no manda nada ni pierde el foco.
  fireEvent.click(menu.getAllByRole('radio', { name: /91G/ })[1])
  expect(menu.getAllByRole('radio', { name: /91G/ })[1]).not.toBeChecked()
  soltar()
  await expect
    .poll(() => enviado)
    .toEqual({
      secciones: [
        { seccion: 6011, grupo: 6112 },
        { seccion: 6022, grupo: null },
        { seccion: 603, grupo: 6030 },
        { seccion: 604, grupo: 6040 },
      ],
    })
})

it('elegir en un curso sin marcar cambia el horario y no guarda', () => {
  const tabla = montar()
  const menu = abrir(tabla, 'ISEE605')
  const radio = menu.getByRole('radio', { name: 'Elegir 02S' })
  fireEvent.click(radio)
  expect(radio).toBeChecked()
  const isee605 = tr(tabla, 'ISEE605')
  // El botón del submenú resume el par y su horario.
  expect(isee605.querySelector('summary')).toHaveTextContent(
    ': 02S (T) Lun 08:00–09:40 · (P) Jue 09:40–11:20',
  )
  expect(within(isee605).getByRole('checkbox')).toBeEnabled()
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

it('un grupo lleno dice «Lleno» y la barra de cupos marca lo libre', () => {
  const tabla = montar()
  const s02 = within(
    abrir(tabla, 'ISEE601').getByRole('group', { name: /^02S/ }),
  )
  const g90 = s02.getByRole('radio', { name: /90G/ }).closest('label')
  expect(g90).toHaveTextContent('Lleno')
  // 0/22 libres: la barra va vacía.
  const barra = cupos(tabla, 'ISEE6E1').getByText('0/22').nextElementSibling
  expect(barra?.firstElementChild).toHaveStyle({ width: '0%' })
})

it('con la matrícula completada el submenú dice «Ver» y los radios no cambian', () => {
  const tabla = montar({ ...MATRICULA, estado: 'completado' })
  const menu = abrir(tabla, 'ISEE601')
  expect(tr(tabla, 'ISEE601').querySelector('summary')).toHaveTextContent(
    /Ver$/,
  )
  for (const radio of menu.getAllByRole('radio')) expect(radio).toBeDisabled()
  const g91 = menu.getAllByRole('radio', { name: /91G/ })[0].closest('label')
  expect(g91).toHaveClass('cursor-default')
  expect(g91).not.toHaveClass('cursor-progress')
})
