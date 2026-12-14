import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from '@tanstack/react-router'
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import { HttpResponse, http } from 'msw'
import { afterEach, expect, it, vi } from 'vitest'
import type { components } from '@/lib/api/schema'
import { server } from '@/testing/server'
import { CON_EXAMEN, FORMULA, urlFormula } from '../testing/formula'
import {
  ACTA_CERRADA,
  CERRADAS,
  GUARDADAS,
  NOTAS,
  type Registro,
  urlExcel,
  urlNotas,
} from '../testing/notas'
import { RegistroNotas } from './registro-notas'

vi.mock('@clerk/react', () => ({ useAuth: () => ({ userId: 'user_1' }) }))

afterEach(() => vi.restoreAllMocks())

const SECCION: components['schemas']['SeccionDocente'] = {
  id: 2,
  curso_codigo: 'ISEE504',
  curso_nombre: 'Sistemas Digitales',
  seccion: '02S',
  alumnos: 2,
  dias: [4],
}
const CERRADA = 'Solo se editan las notas de la unidad vigente.'

async function pintar(registro: Registro = NOTAS) {
  server.use(
    http.get(urlNotas(2), () => HttpResponse.json(registro)),
    http.get(urlFormula(2), () => HttpResponse.json(FORMULA)),
  )
  const raiz = createRootRoute({ component: Outlet })
  const pagina = createRoute({
    getParentRoute: () => raiz,
    path: '/',
    component: () => (
      <RegistroNotas
        seccion={SECCION}
        periodo="2026B"
        docente="Jorge Villanueva Ríos"
        selector={<p>Selector de sección</p>}
      />
    ),
  })
  const router = createRouter({
    routeTree: raiz.addChildren([pagina]),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  render(
    <QueryClientProvider client={new QueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
  await screen.findByRole('table')
}

const campo = (
  alumno: string,
  evaluacion = 'Práctica calificada 1 · Unidad 4',
) => screen.getByRole('textbox', { name: `${evaluacion} de ${alumno}` })
const ALVARADO = 'Alvarado Ccori, Diego Armando'
const CASTILLO = 'Castillo Huerta, Kevin Jesús'
const escribir = (alumno: string, valor: string) =>
  fireEvent.change(campo(alumno), { target: { value: valor } })
const boton = (name: string) => screen.getByRole('button', { name })
// La pestaña abierta; la otra está oculta pero montada y repite algunos textos.
const panel = () => within(screen.getByRole('tabpanel'))
// Para afirmar que algo no se envió: da tiempo a que el PUT llegue a MSW.
const unRato = () => new Promise((r) => setTimeout(r, 50))

it('solo la unidad abierta se edita; el resto, los datos de la sección y el estado salen del servidor', async () => {
  await pintar()
  expect(screen.getAllByRole('textbox')).toHaveLength(2)
  expect(campo(ALVARADO)).toHaveValue('15')
  expect(campo(CASTILLO)).toHaveValue('')
  expect(screen.getAllByRole('columnheader').map((c) => c.textContent)).toEqual(
    [
      'N.º',
      'Código',
      'Apellidos y nombres',
      'Unidad 125 %',
      'Unidad 225 %',
      'Unidad 325 %',
      'Unidad 425 %',
      'PROM FINAL',
    ],
  )
  const fila = screen.getByText(ALVARADO).closest('tr') as HTMLElement
  expect(fila).toHaveTextContent('12')
  expect(fila).toHaveTextContent('14')
  expect(fila).toHaveTextContent('13')
  expect(screen.getAllByText('Abierta').length).toBeGreaterThan(0)
  expect(screen.getByText('Editable hasta')).toBeInTheDocument()
  expect(screen.queryByText(/publica/i)).toBeNull()
  expect(screen.getByText('1 de 2')).toBeInTheDocument()
  expect(screen.getByText('18-12-2026')).toBeInTheDocument()
  expect(screen.getByText('Jorge Villanueva Ríos')).toBeInTheDocument()
  expect(screen.getByText('Selector de sección')).toBeInTheDocument()
  // Con notas sin registrar no hay aviso ni filtros de alumnos.
  expect(screen.queryByText(/Faltan notas por registrar \(/)).toBeNull()
  expect(screen.queryByRole('group', { name: 'Filtrar alumnos' })).toBeNull()
  expect(panel().getByText('PROM FINAL =', { exact: false })).toHaveTextContent(
    'PROM FINAL = (P1U1 + P1U2 + P1U3 + P1U4) / 4',
  )
  expect(boton('Guardar notas')).toHaveAttribute('aria-disabled', 'true')
})

it('guarda solo las celdas cambiadas, con decimales, y muestra lo que devuelve el servidor', async () => {
  await pintar()
  const enviado = vi.fn()
  server.use(
    http.put(urlNotas(2), async ({ request }) => {
      enviado(await request.json())
      return HttpResponse.json(GUARDADAS)
    }),
  )
  escribir(ALVARADO, '14,25')
  escribir(CASTILLO, '12')
  expect(
    screen.getByText(
      'Cambios sin guardar. El PROM FINAL de esas filas es provisional.',
    ),
  ).toBeInTheDocument()
  expect(screen.getByText('Notas completas.')).toBeInTheDocument()
  fireEvent.click(boton('Guardar notas'))
  // El campo ya muestra «14,25» desde que se escribe: se espera al envío, no al valor.
  await waitFor(() => expect(enviado).toHaveBeenCalled())
  expect(enviado).toHaveBeenCalledExactlyOnceWith({
    notas: [
      { detalle_id: 10, codigo: 'P1U4', nota: 14.25 },
      { detalle_id: 11, codigo: 'P1U4', nota: 12 },
    ],
  })
  expect(
    await screen.findByText('Notas guardadas. Tus alumnos ya las ven.'),
  ).toBeInTheDocument()
  expect(screen.getByText('2 de 2')).toBeInTheDocument()
  expect(boton('Guardar notas')).toHaveAttribute('aria-disabled', 'true')
})

it('borrar una nota la envía vacía', async () => {
  await pintar()
  const enviado = vi.fn()
  server.use(
    http.put(urlNotas(2), async ({ request }) => {
      enviado(await request.json())
      return HttpResponse.json(NOTAS)
    }),
  )
  escribir(ALVARADO, '')
  fireEvent.click(boton('Guardar notas'))
  await waitFor(() => expect(enviado).toHaveBeenCalled())
  expect(enviado).toHaveBeenCalledWith({
    notas: [{ detalle_id: 10, codigo: 'P1U4', nota: null }],
  })
})

it.each(['21', '20,01', '14,255', 'x', '-1'])(
  '«%s» marca la celda, avisa y no se envía',
  async (texto) => {
    await pintar()
    const enviado = vi.fn()
    server.use(
      http.put(urlNotas(2), () => {
        enviado()
        return HttpResponse.json(NOTAS)
      }),
    )
    escribir(CASTILLO, '12')
    escribir(ALVARADO, texto)
    expect(campo(ALVARADO)).toHaveAttribute('aria-invalid', 'true')
    expect(campo(CASTILLO)).toHaveAttribute('aria-invalid', 'false')
    expect(
      screen.getByText('Hay 1 alumno con una nota fuera de rango (0 a 20).'),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Corrige las notas fuera de rango para guardar.'),
    ).toBeInTheDocument()
    expect(screen.getByText('De 0 a 20', { exact: false })).toBeInTheDocument()
    expect(boton('Guardar notas')).toHaveAttribute('aria-disabled', 'true')
    fireEvent.click(boton('Guardar notas'))
    await unRato()
    expect(enviado).not.toHaveBeenCalled()
  },
)

it('si el servidor rechaza, muestra su texto, relee y conserva lo escrito', async () => {
  await pintar()
  const lecturas = vi.fn()
  server.use(
    http.get(urlNotas(2), () => {
      lecturas()
      return HttpResponse.json(NOTAS)
    }),
    http.put(urlNotas(2), () =>
      HttpResponse.json({ detail: CERRADA }, { status: 409 }),
    ),
  )
  escribir(ALVARADO, '14,25')
  fireEvent.click(boton('Guardar notas'))
  expect(await screen.findByRole('alert')).toHaveTextContent(CERRADA)
  await waitFor(() => expect(lecturas).toHaveBeenCalled())
  expect(campo(ALVARADO)).toHaveValue('14,25')
  expect(
    screen.getByText(
      'Cambios sin guardar. El PROM FINAL de esas filas es provisional.',
    ),
  ).toBeInTheDocument()
})

it('sin conexión, el aviso sale en español', async () => {
  await pintar()
  server.use(http.put(urlNotas(2), () => HttpResponse.error()))
  escribir(ALVARADO, '14')
  fireEvent.click(boton('Guardar notas'))
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'No se pudo conectar con la API.',
  )
})

it('sin unidades abiertas no hay campos, el estado es «Cerrada» y la fórmula solo se ve', async () => {
  await pintar(CERRADAS)
  expect(screen.queryAllByRole('textbox')).toHaveLength(0)
  expect(
    panel().getByText('Las unidades vencidas no se pueden cambiar.'),
  ).toBeInTheDocument()
  expect(screen.getAllByText('Cerrada').length).toBeGreaterThan(0)
  expect(boton('Ver fórmula')).toBeInTheDocument()
  expect(boton('Guardar notas')).toHaveAttribute('aria-disabled', 'true')
})

it('cambiar de pestaña no pierde lo escrito, y «Editar fórmula» abre la otra', async () => {
  await pintar()
  escribir(ALVARADO, '14,25')
  const pestana = (name: string) => screen.getByRole('tab', { name })
  expect(pestana('Notas por alumno')).toHaveAttribute('aria-selected', 'true')

  fireEvent.click(boton('Editar fórmula'))
  expect(pestana('Fórmula de calificación')).toHaveAttribute(
    'aria-selected',
    'true',
  )
  expect(await screen.findByText('Guardar fórmula')).toBeVisible()
  expect(screen.queryByRole('table', { name: 'Notas por alumno' })).toBeNull()

  fireEvent.click(pestana('Notas por alumno'))
  expect(campo(ALVARADO)).toHaveValue('14,25')
})

it('guardar la fórmula con una evaluación nueva la muestra en la tabla de notas sin recargar', async () => {
  await pintar()
  const conExamen: Registro = {
    ...NOTAS,
    evaluaciones: [
      ...NOTAS.evaluaciones,
      {
        codigo: 'EF',
        nombre: 'Examen final',
        unidad: 4,
        peso: 10,
        editable: true,
      },
    ],
    alumnos: NOTAS.alumnos.map((a) => ({
      ...a,
      notas: { ...a.notas, EF: null },
    })),
  }
  server.use(
    http.put(urlFormula(2), () => HttpResponse.json(CON_EXAMEN)),
    http.get(urlNotas(2), () => HttpResponse.json(conExamen)),
  )
  expect(screen.queryByText('Examen final', { selector: 'th' })).toBeNull()

  fireEvent.click(boton('Editar fórmula'))
  fireEvent.click(boton('Agregar'))
  fireEvent.change(
    screen.getByRole('textbox', {
      name: 'Peso de Práctica calificada 1 · Unidad 4, en porcentaje',
    }),
    { target: { value: '15' } },
  )
  fireEvent.change(
    screen.getByRole('textbox', {
      name: 'Peso de Examen final, en porcentaje',
    }),
    { target: { value: '10' } },
  )
  fireEvent.click(boton('Guardar fórmula'))
  await screen.findByText('Fórmula guardada.')

  fireEvent.click(screen.getByRole('tab', { name: 'Notas por alumno' }))
  expect(
    await screen.findByRole('textbox', {
      name: `Examen final de ${ALVARADO}`,
    }),
  ).toBeEnabled()
})

it('las pestañas se mueven con las flechas', async () => {
  await pintar()
  fireEvent.keyDown(screen.getByRole('tab', { name: 'Notas por alumno' }), {
    key: 'ArrowRight',
  })
  const formula = screen.getByRole('tab', { name: 'Fórmula de calificación' })
  expect(formula).toHaveAttribute('aria-selected', 'true')
  expect(formula).toHaveFocus()
})

it('«Exportar a Excel» descarga el archivo de la sección y, si falla, avisa', async () => {
  await pintar()
  vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:x')
  const bajados: string[] = []
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
    this: HTMLAnchorElement,
  ) {
    bajados.push(this.download)
  })
  server.use(
    http.get(
      urlExcel(2),
      () =>
        new HttpResponse(new Blob(['xlsx']), {
          headers: { 'Content-Type': 'application/octet-stream' },
        }),
    ),
  )
  fireEvent.click(
    screen.getAllByRole('button', { name: 'Exportar a Excel' })[0],
  )
  await waitFor(() => expect(bajados).toEqual(['Notas_ISEE504_02S.xlsx']))

  server.use(
    http.get(urlExcel(2), () => new HttpResponse(null, { status: 403 })),
  )
  fireEvent.click(
    screen.getAllByRole('button', { name: 'Exportar a Excel' })[0],
  )
  expect(
    await screen.findByText('No se pudo descargar las notas.'),
  ).toBeInTheDocument()
})

it('si no cargan las notas, ofrece reintentar', async () => {
  server.use(
    http.get(urlNotas(2), () => new HttpResponse(null, { status: 500 })),
    http.get(urlFormula(2), () => HttpResponse.json(FORMULA)),
  )
  const raiz = createRootRoute({ component: Outlet })
  const pagina = createRoute({
    getParentRoute: () => raiz,
    path: '/',
    component: () => (
      <RegistroNotas seccion={SECCION} periodo="2026B" selector={null} />
    ),
  })
  render(
    <QueryClientProvider client={new QueryClient()}>
      <RouterProvider
        router={createRouter({
          routeTree: raiz.addChildren([pagina]),
          history: createMemoryHistory({ initialEntries: ['/'] }),
        })}
      />
    </QueryClientProvider>,
  )
  expect(
    await screen.findByText('No se pudieron cargar las notas.'),
  ).toBeInTheDocument()
  server.use(http.get(urlNotas(2), () => HttpResponse.json(NOTAS)))
  fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }))
  expect(await screen.findByRole('table')).toBeInTheDocument()
})

it('el chip distingue «Acta cerrada» de «Cerrada»', async () => {
  await pintar(ACTA_CERRADA)
  expect(screen.getAllByText('Acta cerrada').length).toBeGreaterThan(0)
  cleanup()

  await pintar(CERRADAS)
  expect(screen.getAllByText('Cerrada').length).toBeGreaterThan(0)
  expect(screen.queryByText('Acta cerrada')).toBeNull()
})

const promFinal = (alumno: string) =>
  within(screen.getByText(alumno).closest('tr') as HTMLElement)
    .getAllByRole('cell')
    .at(-1) as HTMLElement
const PROVISIONAL = 'Provisional'

it('al escribir una nota válida, el PROM FINAL de la fila cambia al instante y se marca provisional', async () => {
  await pintar()
  expect(promFinal(CASTILLO)).toHaveTextContent(/^7 \(desaprobada\)$/)
  escribir(CASTILLO, '12')
  // (9 + 10 + 8 + 12) / 4 = 9,75 → 10
  expect(promFinal(CASTILLO)).toHaveTextContent(
    `10 (desaprobada)${PROVISIONAL} hasta guardar las notas`,
  )
  expect(promFinal(ALVARADO)).not.toHaveTextContent(PROVISIONAL)
  expect(
    screen.getByText(
      'Cambios sin guardar. El PROM FINAL de esas filas es provisional.',
    ),
  ).toBeInTheDocument()
})

it.each(['21', 'x'])(
  'con «%s» la fila vuelve al PROM FINAL guardado, sin marca, y el campo marca el error',
  async (texto) => {
    await pintar()
    escribir(CASTILLO, '12')
    escribir(CASTILLO, texto)
    expect(promFinal(CASTILLO)).toHaveTextContent(/^7 \(desaprobada\)$/)
    expect(screen.getByText('De 0 a 20')).toBeInTheDocument()
  },
)

it('tras guardar, el PROM FINAL es el del servidor y desaparece la marca', async () => {
  await pintar()
  const [alvarado, castillo] = GUARDADAS.alumnos
  server.use(
    http.put(urlNotas(2), () =>
      HttpResponse.json({
        ...GUARDADAS,
        alumnos: [alvarado, { ...castillo, prom_final: 15 }],
      }),
    ),
  )
  escribir(CASTILLO, '12')
  expect(promFinal(CASTILLO)).toHaveTextContent(PROVISIONAL)
  fireEvent.click(boton('Guardar notas'))
  expect(
    await screen.findByText('Notas guardadas. Tus alumnos ya las ven.'),
  ).toBeInTheDocument()
  expect(promFinal(CASTILLO)).toHaveTextContent(/^15$/)
})

it('volver a escribir el valor guardado quita la marca', async () => {
  await pintar()
  escribir(ALVARADO, '14')
  expect(promFinal(ALVARADO)).toHaveTextContent(PROVISIONAL)
  escribir(ALVARADO, '15')
  expect(promFinal(ALVARADO)).toHaveTextContent(/^14$/)
})
