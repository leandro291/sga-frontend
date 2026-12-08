import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen } from '@testing-library/react'
import { HttpResponse, http } from 'msw'
import { expect, it, vi } from 'vitest'
import { server } from '@/testing/server'
import { MiSesion } from './mi-sesion'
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
        <MiSesion />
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

it('muestra nombre y rol', async () => {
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
  expect(
    await screen.findByRole('heading', { name: 'Alejandra Quispe Rojas' }),
  ).toBeInTheDocument()
  expect(screen.getByText('estudiante')).toBeInTheDocument()
})

it('403 muestra sin acceso', async () => {
  responderYo(403)
  montar()
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Tu cuenta no tiene acceso.',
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
