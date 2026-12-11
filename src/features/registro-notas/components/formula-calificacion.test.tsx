import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { HttpResponse, http } from 'msw'
import { expect, it, vi } from 'vitest'
import { server } from '@/testing/server'
import {
  BLOQUEADA,
  CON_EXAMEN,
  FORMULA,
  type Formula,
  urlFormula,
} from '../testing/formula'
import { FormulaCalificacion } from './formula-calificacion'

vi.mock('@clerk/react', () => ({ useAuth: () => ({ userId: 'user_1' }) }))

async function pintar(formula: Formula = FORMULA) {
  server.use(http.get(urlFormula(2), () => HttpResponse.json(formula)))
  render(
    <QueryClientProvider client={new QueryClient()}>
      <FormulaCalificacion seccionId={2} />
    </QueryClientProvider>,
  )
  await screen.findByRole('table')
}

const peso = (nombre: string) =>
  screen.getByRole('textbox', { name: `Peso de ${nombre}, en porcentaje` })
const escribir = (nombre: string, valor: string) =>
  fireEvent.change(peso(nombre), { target: { value: valor } })
const boton = (name: string) => screen.getByRole('button', { name })
const estado = () => screen.getByRole('status')
const campos = () =>
  screen.getAllByRole('textbox').map((c) => c.getAttribute('aria-label'))
// Para afirmar que algo no se envió: da tiempo a que el PUT llegue a MSW.
const unRato = () => new Promise((r) => setTimeout(r, 50))

function agregarExamen() {
  fireEvent.click(boton('Agregar'))
  escribir('Práctica calificada 1 · Unidad 4', '15')
  escribir('Examen final', '10')
}

it('las unidades cerradas salen desactivadas y solo se guarda con cambios que sumen 100', async () => {
  await pintar()
  const enviado = vi.fn()
  server.use(
    http.put(urlFormula(2), () => {
      enviado()
      return HttpResponse.json(FORMULA)
    }),
  )
  expect(peso('Práctica calificada 1 · Unidad 1')).toBeDisabled()
  expect(peso('Práctica calificada 1 · Unidad 4')).toBeEnabled()
  expect(
    screen.getByText(
      'Las unidades publicadas o vencidas no se pueden cambiar.',
    ),
  ).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: /^Quitar/ })).toBeNull()
  expect(estado()).toHaveTextContent('Fórmula vigente.')
  expect(boton('Guardar fórmula')).toHaveAttribute('aria-disabled', 'true')

  escribir('Práctica calificada 1 · Unidad 4', '15')
  expect(estado()).toHaveTextContent('Los pesos suman 90 %; deben sumar 100 %.')
  expect(
    screen.getByText('PROM FINAL = completa los pesos'),
  ).toBeInTheDocument()
  expect(boton('Guardar fórmula')).toHaveAttribute('aria-disabled', 'true')
  fireEvent.click(boton('Guardar fórmula'))
  await unRato()
  expect(enviado).not.toHaveBeenCalled()
})

it('agrega una evaluación con el foco en su peso y, al quitarla, vuelve a lo vigente', async () => {
  await pintar()
  fireEvent.click(boton('Agregar'))
  expect(screen.getByText('Nueva')).toBeInTheDocument()
  expect(peso('Examen final')).toHaveFocus()
  expect(estado()).toHaveTextContent(
    'Falta el peso (1 a 100) de: Examen final.',
  )

  escribir('Práctica calificada 1 · Unidad 4', '15')
  escribir('Examen final', '10')
  expect(estado()).toHaveTextContent('Cambios sin guardar.')
  expect(
    screen.getByText(
      'PROM FINAL = 0.25 × P1U1 + 0.25 × P1U2 + 0.25 × P1U3 + 0.15 × P1U4 + 0.10 × EF',
    ),
  ).toBeInTheDocument()
  expect(boton('Guardar fórmula')).toHaveAttribute('aria-disabled', 'false')

  fireEvent.click(boton('Quitar Examen final'))
  expect(
    screen.getByRole('combobox', { name: 'Agregar evaluación' }),
  ).toHaveFocus()
  escribir('Práctica calificada 1 · Unidad 4', '25')
  expect(estado()).toHaveTextContent('Fórmula vigente.')
})

it('«Volver a la fórmula original» deja 4 × 25 sin guardar', async () => {
  await pintar(CON_EXAMEN)
  fireEvent.click(boton('Volver a la fórmula original'))
  expect(peso('Práctica calificada 1 · Unidad 4')).toHaveValue('25')
  expect(screen.queryByText('Examen final', { selector: 'td' })).toBeNull()
  expect(estado()).toHaveTextContent('Cambios sin guardar.')
})

it('si una unidad cerrada no está en 25 %, no se puede volver a la original', async () => {
  const [primera, ...resto] = FORMULA.evaluaciones
  await pintar({
    ...FORMULA,
    evaluaciones: [{ ...primera, peso: 20 }, ...resto],
  })
  expect(boton('Volver a la fórmula original')).toBeDisabled()
})

it('guarda la lista completa y avisa', async () => {
  await pintar()
  const enviado = vi.fn()
  server.use(
    http.put(urlFormula(2), async ({ request }) => {
      enviado(await request.json())
      return HttpResponse.json(CON_EXAMEN)
    }),
  )
  agregarExamen()
  boton('Guardar fórmula').focus()
  fireEvent.click(boton('Guardar fórmula'))

  await waitFor(() => expect(estado()).toHaveTextContent('Fórmula guardada.'))
  // Queda desactivado sin soltar el foco, y pulsarlo no vuelve a enviar.
  expect(boton('Guardar fórmula')).toHaveFocus()
  expect(boton('Guardar fórmula')).toBeEnabled()
  fireEvent.click(boton('Guardar fórmula'))
  expect(enviado).toHaveBeenCalledWith({
    evaluaciones: [
      { codigo: 'P1U1', peso: 25 },
      { codigo: 'P1U2', peso: 25 },
      { codigo: 'P1U3', peso: 25 },
      { codigo: 'P1U4', peso: 15 },
      { codigo: 'EF', peso: 10 },
    ],
  })
  expect(screen.queryByText('Nueva')).toBeNull()
  expect(boton('Guardar fórmula')).toHaveAttribute('aria-disabled', 'true')
  await unRato()
  expect(enviado).toHaveBeenCalledTimes(1)
})

it('si el servidor rechaza, muestra su texto y conserva el borrador', async () => {
  await pintar()
  server.use(
    http.put(urlFormula(2), () =>
      HttpResponse.json(
        { detail: 'Las unidades publicadas o vencidas no se pueden cambiar.' },
        { status: 409 },
      ),
    ),
  )
  agregarExamen()
  fireEvent.click(boton('Guardar fórmula'))

  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Las unidades publicadas o vencidas no se pueden cambiar.',
  )
  expect(peso('Examen final')).toHaveValue('10')
  expect(boton('Guardar fórmula')).toHaveAttribute('aria-disabled', 'false')
})

it('si la unidad se cerró mientras se editaba, relee y deja lo guardado sin editar', async () => {
  await pintar()
  server.use(
    http.put(urlFormula(2), () =>
      HttpResponse.json(
        { detail: 'Las unidades publicadas o vencidas no se pueden cambiar.' },
        { status: 409 },
      ),
    ),
    http.get(urlFormula(2), () => HttpResponse.json(BLOQUEADA)),
  )
  agregarExamen()
  fireEvent.click(boton('Guardar fórmula'))

  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Las unidades publicadas o vencidas no se pueden cambiar.',
  )
  expect(estado()).toHaveTextContent('Notas publicadas: fórmula bloqueada.')
  expect(peso('Práctica calificada 1 · Unidad 4')).toBeDisabled()
  expect(peso('Práctica calificada 1 · Unidad 4')).toHaveValue('25')
  expect(screen.queryByText('Nueva')).toBeNull()
})

// Con la U3 abierta, cerrar la U4 no bloquea toda la fórmula (como en el backend).
const conU3Abierta = (formula: Formula): Formula => ({
  ...formula,
  evaluaciones: formula.evaluaciones.map((e) => ({
    ...e,
    bloqueada: e.unidad < 3,
  })),
})

// La U4 se cierra mientras se edita: el PUT da 409 y la relectura la trae cerrada.
function cerrarAlGuardar(formula: Formula) {
  server.use(
    http.put(urlFormula(2), () =>
      HttpResponse.json({ detail: 'Unidad cerrada.' }, { status: 409 }),
    ),
    http.get(urlFormula(2), () =>
      HttpResponse.json({
        ...formula,
        evaluaciones: formula.evaluaciones.map((e) => ({
          ...e,
          bloqueada: e.bloqueada || e.unidad === 4,
        })),
        disponibles: formula.disponibles.filter((e) => e.unidad !== 4),
      }),
    ),
  )
  fireEvent.click(boton('Guardar fórmula'))
  return screen.findByRole('alert')
}

it('lo quitado en una unidad que se cerró vuelve, en su sitio', async () => {
  const formula = conU3Abierta(CON_EXAMEN)
  await pintar(formula)
  const originales = campos()
  fireEvent.click(boton('Quitar Examen final'))
  expect(campos()).toEqual(originales.slice(0, -1))
  escribir('Práctica calificada 1 · Unidad 4', '25')
  await cerrarAlGuardar(formula)

  expect(campos()).toEqual(originales)
  expect(peso('Examen final')).toHaveValue('10')
  expect(peso('Práctica calificada 1 · Unidad 4')).toHaveValue('15')
  expect(peso('Práctica calificada 1 · Unidad 4')).toBeDisabled()
  expect(peso('Práctica calificada 1 · Unidad 3')).toBeEnabled()
  expect(estado()).toHaveTextContent('Fórmula vigente.')
})

it('lo agregado en una unidad que se cerró desaparece', async () => {
  const formula = conU3Abierta(FORMULA)
  await pintar(formula)
  const originales = campos()
  agregarExamen()
  await cerrarAlGuardar(formula)

  expect(campos()).toEqual(originales)
  expect(peso('Práctica calificada 1 · Unidad 4')).toBeDisabled()
  expect(peso('Práctica calificada 1 · Unidad 3')).toBeEnabled()
  expect(estado()).toHaveTextContent('Fórmula vigente.')
  expect(boton('Guardar fórmula')).toHaveAttribute('aria-disabled', 'true')
})

it('mientras guarda, el campo queda de solo lectura sin desactivarse', async () => {
  await pintar()
  let responder = () => {}
  const espera = new Promise<void>((r) => {
    responder = r
  })
  server.use(
    http.put(urlFormula(2), async () => {
      await espera
      return HttpResponse.json(CON_EXAMEN)
    }),
  )
  agregarExamen()
  fireEvent.click(boton('Guardar fórmula'))

  await waitFor(() => expect(peso('Examen final')).toHaveAttribute('readonly'))
  // Desactivado, el navegador mandaría el foco al `body` al enviar con Enter.
  expect(peso('Examen final')).toBeEnabled()
  responder()
  await waitFor(() => expect(estado()).toHaveTextContent('Fórmula guardada.'))
  expect(peso('Examen final')).not.toHaveAttribute('readonly')
})

it('sin conexión, avisa en español', async () => {
  await pintar()
  server.use(http.put(urlFormula(2), () => HttpResponse.error()))
  agregarExamen()
  fireEvent.click(boton('Guardar fórmula'))

  expect(await screen.findByRole('alert')).toHaveTextContent(
    'No se pudo conectar con la API.',
  )
})

it('bloqueada: nada se edita', async () => {
  await pintar(BLOQUEADA)
  expect(estado()).toHaveTextContent('Notas publicadas: fórmula bloqueada.')
  for (const campo of screen.getAllByRole('textbox'))
    expect(campo).toBeDisabled()
  expect(screen.queryByRole('combobox')).toBeNull()
  expect(boton('Guardar fórmula')).toHaveAttribute('aria-disabled', 'true')
  expect(boton('Volver a la fórmula original')).toBeDisabled()
})

it('si falla la lectura avisa y, al reintentar, la muestra', async () => {
  server.use(
    http.get(urlFormula(2), () => HttpResponse.json({}, { status: 500 })),
  )
  render(
    <QueryClientProvider client={new QueryClient()}>
      <FormulaCalificacion seccionId={2} />
    </QueryClientProvider>,
  )
  expect(
    await screen.findByText('No se pudo cargar la fórmula.'),
  ).toBeInTheDocument()
  server.use(http.get(urlFormula(2), () => HttpResponse.json(FORMULA)))
  fireEvent.click(boton('Reintentar'))
  expect(await screen.findByRole('table')).toBeInTheDocument()
})
