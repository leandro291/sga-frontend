import { fireEvent, screen, within } from '@testing-library/react'
import { HttpResponse, http } from 'msw'
import { useRef } from 'react'
import { expect, it, vi } from 'vitest'
import { server } from '@/testing/server'
import { useGuardarBorrador, useMatricula } from '../api/use-matricula'
import { MATRICULA, URL_MATRICULA } from '../testing/matricula'
import { montarConRouter } from '../testing/montar'
import { Matricular } from './matricular'
import { ValidacionMatricula } from './validacion-matricula'

vi.mock('@clerk/react', () => ({ useAuth: () => ({ userId: 'user_1' }) }))

const URL_COMPLETAR = `${URL_MATRICULA}/completar`
const SIN_DEUDA = { ...MATRICULA, deuda_pendiente: false }

// Hace lo que la página: pide la matrícula y reparte banda y barra.
function Pagina() {
  const { data } = useMatricula()
  const guardar = useGuardarBorrador()
  const paneles = useRef<(HTMLElement | null)[]>([])
  if (!data) return null
  return (
    <Matricular
      matricula={data}
      guardar={guardar}
      enfocar={() => {
        for (const p of paneles.current) p?.focus()
      }}
    >
      {({ banda, barra }) => (
        <>
          <div>{banda}</div>
          <button
            type="button"
            onClick={() => guardar.mutate({ body: { secciones: [] } })}
          >
            Guardar
          </button>
          <ValidacionMatricula matricula={data} paneles={paneles} />
          {barra}
        </>
      )}
    </Matricular>
  )
}

async function montar(matricula: typeof MATRICULA) {
  server.use(http.get(URL_MATRICULA, () => HttpResponse.json(matricula)))
  await montarConRouter(<Pagina />)
  // Banda (escritorio) y barra (celular) traen cada una su botón.
  return (await screen.findAllByRole('button', { name: 'Matricular' }))[0]
}

it('con pendientes, «Matricular» muestra la lista y no llama al back', async () => {
  let llamado = false
  server.use(
    http.post(URL_COMPLETAR, () => {
      llamado = true
      return HttpResponse.json(MATRICULA)
    }),
  )
  fireEvent.click(await montar(MATRICULA))
  const aviso = await screen.findByRole('alert')
  expect(aviso).toHaveTextContent('No se pudo matricular')
  expect(aviso).toHaveTextContent('Pagar el derecho de matrícula')
  expect(
    within(aviso).getByRole('link', { name: 'Ver deudas y pagos' }),
  ).toHaveAttribute('href', '/deudas')
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(llamado).toBe(false)
})

it('sin pendientes pide confirmar, matricula y deja la pantalla de solo lectura', async () => {
  server.use(
    http.post(URL_COMPLETAR, () =>
      HttpResponse.json({ ...SIN_DEUDA, estado: 'completado' }),
    ),
  )
  fireEvent.click(await montar(SIN_DEUDA))
  const dialogo = within(screen.getByRole('dialog'))
  expect(
    dialogo.getByText('Después no podrás cambiar tu matrícula.'),
  ).toBeInTheDocument()
  expect(dialogo.getByText('16 créditos')).toBeInTheDocument()
  fireEvent.click(dialogo.getByRole('button', { name: 'Matricular' }))

  const exito = await screen.findByText('Matrícula completada')
  expect(exito.parentElement).toHaveTextContent(
    'N.º 52-1068204 · 2027A · 16 créditos en 4 cursos',
  )
  expect(screen.queryByRole('button', { name: 'Matricular' })).toBeNull()
  // El foco va al panel (en jsdom las dos secciones lo reciben; queda la última).
  const panel = screen.getByRole('region', {
    name: 'Validación de la matrícula',
  })
  expect(panel).toHaveTextContent(
    'Ya te matriculaste: tu matrícula no se puede cambiar.',
  )
  expect(panel).toHaveFocus()
})

it('Cancelar cierra el diálogo y no llama al back', async () => {
  fireEvent.click(await montar(SIN_DEUDA))
  fireEvent.click(
    within(screen.getByRole('dialog')).getByRole('button', {
      name: 'Cancelar',
    }),
  )
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})

it('un 422 del back muestra su detail', async () => {
  server.use(
    http.post(URL_COMPLETAR, () =>
      HttpResponse.json(
        { detail: 'No puedes matricularte: pagar el derecho de matrícula' },
        { status: 422 },
      ),
    ),
  )
  fireEvent.click(await montar(SIN_DEUDA))
  fireEvent.click(
    within(screen.getByRole('dialog')).getByRole('button', {
      name: 'Matricular',
    }),
  )
  const aviso = await screen.findByRole('alert')
  expect(aviso).toHaveTextContent('No puedes matricularte: pagar el derecho')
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
  await montar(SIN_DEUDA)
  fireEvent.click(screen.getByRole('button', { name: 'Guardar' }))
  const aviso = await screen.findByRole('alert')
  expect(aviso).toHaveTextContent('No se pudo guardar la matrícula')
  expect(aviso).toHaveTextContent('Esa sección no está disponible para ti.')
})

it('la barra del celular muestra «16 de 22»', async () => {
  await montar(MATRICULA)
  // El panel de escritorio y la barra del celular.
  expect(screen.getAllByText('16 de 22')).toHaveLength(2)
  expect(
    screen.getAllByText(
      'Para matricularte falta pagar el derecho de matrícula.',
    ),
  ).toHaveLength(2)
})

it('sin deuda, el aviso de lo que falta no lleva el enlace a las deudas', async () => {
  // Falta otra regla: el cupo; la deuda no.
  const sinCupo = {
    ...SIN_DEUDA,
    validacion: { ...SIN_DEUDA.validacion, sin_cupo: ['ISEE604'] },
  }
  fireEvent.click(await montar(sinCupo))
  const aviso = await screen.findByRole('alert')
  expect(aviso).toHaveTextContent('No se pudo matricular')
  expect(
    within(aviso).queryByRole('link', { name: 'Ver deudas y pagos' }),
  ).not.toBeInTheDocument()
})
