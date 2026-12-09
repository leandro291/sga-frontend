import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { HttpResponse, http } from 'msw'
import { expect, it, vi } from 'vitest'
import { server } from '@/testing/server'
import { useGuardarBorrador } from '../api/use-matricula'
import { MATRICULA, URL_MATRICULA } from '../testing/matricula'
import { CursosHabilitados } from './cursos-habilitados'

vi.mock('@clerk/react', () => ({ useAuth: () => ({ userId: 'user_1' }) }))

// La página pasa `guardar` a la tabla: aquí lo hace este arnés.
function Pagina({ matricula }: { matricula: typeof MATRICULA }) {
  const guardar = useGuardarBorrador()
  return <CursosHabilitados matricula={matricula} guardar={guardar} />
}

function montar(matricula = MATRICULA) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  render(
    <QueryClientProvider client={client}>
      <Pagina matricula={matricula} />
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

it('con el último cupo de su sección, el alumno aún puede cambiar de grupo en ella', () => {
  const [isee601, ...otros] = MATRICULA.cursos
  const llena = {
    ...isee601,
    secciones: [{ ...isee601.secciones[0], libres: 0 }, isee601.secciones[1]],
  }
  const tabla = montar({ ...MATRICULA, cursos: [llena, ...otros] })
  const menu = abrir(tabla, 'ISEE601')
  const s01 = within(menu.getByRole('group', { name: /^01S/ }))
  expect(s01.getByRole('radio', { name: /91G/ })).toBeEnabled()
  // Otra sección sin cupo sí queda cerrada.
  const s02 = within(menu.getByRole('group', { name: /^02S/ }))
  expect(s02.getByRole('radio', { name: /90G/ })).toBeDisabled()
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

it('con la matrícula completada las opciones llenas no muestran cursor-not-allowed', () => {
  const tabla = montar({ ...MATRICULA, estado: 'completado' })
  const s02 = within(
    abrir(tabla, 'ISEE601').getByRole('group', { name: /^02S/ }),
  )
  const g90 = s02.getByRole('radio', { name: /90G/ }).closest('label')
  expect(g90).toHaveTextContent('Lleno')
  expect(g90).toHaveClass('cursor-default')
  expect(g90).not.toHaveClass('cursor-not-allowed')
})

it('el botón del submenú de un curso elegido lleva el borde marino', () => {
  const tabla = montar()
  const borde = (codigo: string) =>
    tr(tabla, codigo).querySelector('summary') as HTMLElement
  expect(borde('ISEE601')).toHaveClass('border-marino-2')
  expect(borde('ISEE605')).toHaveClass('border-borde-campo')
})

const CRUCE = {
  ...MATRICULA,
  validacion: {
    ...MATRICULA.validacion,
    cruces: [{ cursos: ['ISEE602', 'ISEE603'], dia: 1, inicio: '08:00:00' }],
  },
}

it('los dos cursos que se cruzan llevan «Cruce de horario» en la columna Curso', () => {
  const tabla = montar(CRUCE)
  for (const codigo of ['ISEE602', 'ISEE603']) {
    const celda = within(tr(tabla, codigo).children[1] as HTMLElement)
    expect(celda.getByText('Cruce de horario')).toBeInTheDocument()
    expect(tr(tabla, codigo)).toHaveClass('bg-aviso-suave')
  }
  expect(tabla.getAllByText('Cruce de horario')).toHaveLength(2)
})

it('marcar ISEE605 con el guardado pendiente deja el foco en la casilla', async () => {
  let soltar = () => {}
  const espera = new Promise<void>((r) => {
    soltar = r
  })
  server.use(
    http.put(URL_MATRICULA, async () => {
      await espera
      return HttpResponse.json(MATRICULA)
    }),
  )
  const casilla = fila(montar(), 'ISEE605').getByRole('checkbox')
  casilla.focus()
  fireEvent.click(casilla)
  await expect.poll(() => casilla.getAttribute('aria-disabled')).toBe('true')
  expect(casilla).toBeEnabled()
  expect(casilla).toHaveFocus()
  soltar()
})
