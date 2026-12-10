import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { HttpResponse, http } from 'msw'
import { expect, it, vi } from 'vitest'
import { server } from '@/testing/server'
import { MATERIAL, type MaterialDocente } from '../testing/material'
import { montarEditable } from '../testing/pagina'

vi.mock('@clerk/react', () => ({ useAuth: () => ({ userId: 'u1' }) }))

const URL_UNO = 'http://localhost:8000/api/v1/material/1'
const TITULO = 'Presentación de la semana 1'

// El material como lo devolvería el back tras el cambio.
function conMaterial(cambiar: (titulo: string) => string | null) {
  const copia: MaterialDocente = structuredClone(MATERIAL)
  const semana = copia.secciones[0].semanas[0]
  semana.material = semana.material.flatMap((m) => {
    if (m.id !== 1) return [m]
    const titulo = cambiar(m.titulo)
    return titulo === null ? [] : [{ ...m, titulo }]
  })
  return copia
}

it('cambia el título en el sitio', async () => {
  let actual = MATERIAL
  const cuerpo = vi.fn()
  server.use(
    http.patch(URL_UNO, async ({ request }) => {
      cuerpo(await request.json())
      actual = conMaterial(() => 'Diapositivas')
      return HttpResponse.json({ id: 1, titulo: 'Diapositivas' })
    }),
  )
  await montarEditable({ leer: () => actual })
  fireEvent.click(screen.getByRole('button', { name: `Editar ${TITULO}` }))
  const campo = screen.getByRole('textbox', { name: 'Nuevo título' })
  expect(campo).toHaveFocus()
  fireEvent.change(campo, { target: { value: ' ' } })
  expect(screen.getByRole('button', { name: 'Guardar' })).toBeDisabled()
  fireEvent.change(campo, { target: { value: 'Diapositivas' } })
  fireEvent.click(screen.getByRole('button', { name: 'Guardar' }))
  expect(screen.getByRole('button', { name: 'Cancelar' })).toBeDisabled()

  expect(await screen.findByText('Título actualizado.')).toBeInTheDocument()
  expect(cuerpo).toHaveBeenCalledWith({ titulo: 'Diapositivas' })
  expect(
    screen.getByRole('button', { name: 'Editar Diapositivas' }),
  ).toHaveFocus()
})

it('un 409 al cambiar el título muestra el texto del servidor', async () => {
  server.use(
    http.patch(URL_UNO, () =>
      HttpResponse.json(
        { detail: 'Ya hay un material con ese título en esa semana.' },
        { status: 409 },
      ),
    ),
  )
  await montarEditable()
  fireEvent.click(screen.getByRole('button', { name: `Editar ${TITULO}` }))
  fireEvent.change(screen.getByRole('textbox', { name: 'Nuevo título' }), {
    target: { value: 'Otro' },
  })
  fireEvent.click(screen.getByRole('button', { name: 'Guardar' }))
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Ya hay un material con ese título en esa semana.',
  )
})

it('quita solo tras confirmar', async () => {
  let actual = MATERIAL
  const borrado = vi.fn()
  server.use(
    http.delete(URL_UNO, () => {
      borrado()
      actual = conMaterial(() => null)
      return new HttpResponse(null, { status: 204 })
    }),
  )
  await montarEditable({ leer: () => actual })
  const quitar = screen.getByRole('button', { name: `Quitar ${TITULO}` })

  fireEvent.click(quitar)
  const dialogo = screen.getByRole('dialog', { name: `¿Quitar «${TITULO}»?` })
  const cancelar = within(dialogo).getByRole('button', { name: 'Cancelar' })
  expect(cancelar).toHaveFocus()
  fireEvent.click(cancelar)
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(borrado).not.toHaveBeenCalled()

  fireEvent.click(quitar)
  fireEvent.click(
    within(screen.getByRole('dialog')).getByRole('button', { name: 'Quitar' }),
  )
  expect(await screen.findByText('Material quitado.')).toBeInTheDocument()
  expect(borrado).toHaveBeenCalledOnce()
  await waitFor(() =>
    expect(screen.queryByText(TITULO)).not.toBeInTheDocument(),
  )
  expect(screen.getByRole('listitem', { name: 'Semana 1' })).toHaveFocus()
})
