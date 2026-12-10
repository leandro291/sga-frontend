import { fireEvent, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { montarEditable } from '../testing/pagina'
import { simularSubida } from '../testing/subida'

vi.mock('@clerk/react', () => ({ useAuth: () => ({ userId: 'u1' }) }))
afterEach(() => vi.restoreAllMocks())

const elegir = (nombre: string) =>
  fireEvent.change(screen.getByLabelText('Archivo PDF del sílabo'), {
    target: { files: [new File(['x'], nombre)] },
  })

it.each([
  [0, 'Reemplazar sílabo', 'Sílabo reemplazado: silabo.pdf', 10],
  [1, 'Subir sílabo', 'Sílabo publicado: silabo.pdf', 11],
])('sección %i: «%s» sube el PDF', async (indice, boton, aviso, seccionId) => {
  await montarEditable({ indice })
  const { enviado } = simularSubida()
  expect(
    screen.queryByLabelText('Archivo PDF del sílabo'),
  ).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: boton }))
  const publicar = screen.getByRole('button', { name: 'Publicar sílabo' })

  elegir('silabo.docx')
  expect(
    screen.getByText('Formato no permitido. Usa un archivo PDF.'),
  ).toBeInTheDocument()
  expect(publicar).toBeDisabled()

  elegir('silabo.pdf')
  fireEvent.click(publicar)
  expect(screen.getByRole('button', { name: 'Cancelar' })).toBeDisabled()
  expect(await screen.findByText(aviso)).toBeInTheDocument()
  expect(enviado()).toMatchObject({ seccionId, campos: { tipo: 'silabo' } })
  expect(screen.getByRole('button', { name: boton })).toHaveFocus()
})
