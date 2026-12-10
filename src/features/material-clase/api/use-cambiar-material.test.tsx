import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import { HttpResponse, http } from 'msw'
import type { ReactNode } from 'react'
import { expect, it, vi } from 'vitest'
import { server } from '@/testing/server'
import { simularSubida } from '../testing/material'
import { useRenombrarMaterial, useSubirArchivo } from './use-cambiar-material'

vi.mock('@clerk/react', () => ({ useAuth: () => ({ userId: 'u1' }) }))

const URL_MAT = 'http://localhost:8000/api/v1/material/5'

function usar<T>(hook: () => T) {
  const cliente = new QueryClient()
  const invalidar = vi.spyOn(cliente, 'invalidateQueries')
  const r = renderHook(hook, {
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={cliente}>{children}</QueryClientProvider>
    ),
  })
  return { ...r, invalidar }
}

it('una mutación fallida deja el detail del servidor y el código, y vuelve a leer', async () => {
  server.use(
    http.patch(URL_MAT, () =>
      HttpResponse.json(
        { detail: 'Ya hay un material con ese título en esa semana.' },
        { status: 409 },
      ),
    ),
  )
  const { result, invalidar } = usar(() => useRenombrarMaterial())
  act(() => result.current.mutate({ id: 5, titulo: 'Repetido' }))
  await waitFor(() => expect(result.current.isError).toBe(true))
  expect(result.current.error?.message).toBe(
    'Ya hay un material con ese título en esa semana.',
  )
  expect(result.current.error?.cause).toBe(409)
  expect(invalidar).toHaveBeenCalledWith({
    queryKey: ['material-docente', 'u1'],
  })
})

it('subir un archivo manda multipart con tipo, semana, título y archivo', async () => {
  const { enviado } = simularSubida()
  const { result } = usar(() => useSubirArchivo())
  const archivo = new File(['x'], 'guia.pdf', { type: 'application/pdf' })
  act(() =>
    result.current.mutate({
      seccionId: 10,
      semana: 3,
      titulo: 'Guía',
      archivo,
    }),
  )
  await waitFor(() => expect(result.current.isSuccess).toBe(true))
  expect(enviado()).toEqual({
    ruta: '/api/v1/secciones/{seccion_id}/material',
    seccionId: 10,
    campos: { tipo: 'archivo', semana: '3', titulo: 'Guía', archivo },
  })
})
