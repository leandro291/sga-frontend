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

it('403 muestra que falta el rol', async () => {
  responderYo(403)
  montar()
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Tu cuenta aún no tiene un rol asignado. Pide a quien administra el SGA que te lo asigne y vuelve a ingresar.',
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
