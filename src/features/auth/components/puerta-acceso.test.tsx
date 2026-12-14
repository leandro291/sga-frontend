import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen } from '@testing-library/react'
import { HttpResponse, http } from 'msw'
import { expect, it, vi } from 'vitest'
import { server } from '@/testing/server'
import { PuertaAcceso } from './puerta-acceso'

const signOut = vi.fn()
vi.mock('@clerk/react', () => ({
  useAuth: () => ({ userId: 'user_1' }),
  useClerk: () => ({ signOut }),
}))

const URL_YO = 'http://localhost:8000/api/v1/yo'

function montar() {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <PuertaAcceso>
        <p>Contenido</p>
      </PuertaAcceso>
    </QueryClientProvider>,
  )
}

function responderYo(status: number) {
  server.use(
    http.get(URL_YO, () =>
      HttpResponse.json({ detail: 'No autorizado' }, { status }),
    ),
  )
}

it('200 pinta la página', async () => {
  server.use(
    http.get(URL_YO, () =>
      HttpResponse.json({
        persona_id: 1,
        nombres: 'Alejandra',
        apellido_paterno: 'Quispe',
        apellido_materno: 'Rojas',
        correo: 'alejandra.quispe@unac.edu.pe',
        roles: ['estudiante'],
      }),
    ),
  )
  montar()
  expect(await screen.findByText('Contenido')).toBeInTheDocument()
})

it('403 avisa que no hay acceso con esta cuenta', async () => {
  responderYo(403)
  montar()
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'No pudimos darte acceso al SGA con esta cuenta. Pide a quien administra el SGA que revise tu rol y tu correo institucional, y vuelve a ingresar.',
  )
  signOut.mockClear()
  fireEvent.click(screen.getByRole('button', { name: 'Cerrar sesión' }))
  expect(signOut).toHaveBeenCalledOnce()
})

it('401 pide ingresar de nuevo', async () => {
  responderYo(401)
  montar()
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Tu sesión no es válida.',
  )
  signOut.mockClear()
  fireEvent.click(screen.getByRole('button', { name: 'Ingresar de nuevo' }))
  expect(signOut).toHaveBeenCalledOnce()
})

it.each([
  [
    503,
    { detail: 'No hay una matrícula abierta.' },
    'No hay una matrícula abierta.',
  ],
  [503, {}, 'No se pudo conectar con la API.'],
  [500, { detail: 'Error interno' }, 'No se pudo conectar con la API.'],
])('%i con %o muestra «%s»', async (status, cuerpo, texto) => {
  server.use(http.get(URL_YO, () => HttpResponse.json(cuerpo, { status })))
  montar()
  expect(await screen.findByRole('alert')).toHaveTextContent(texto)
})
