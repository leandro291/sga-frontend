import { fireEvent, screen, within } from '@testing-library/react'
import { HttpResponse, http } from 'msw'
import { afterEach, expect, it, vi } from 'vitest'
import { server } from '@/testing/server'
import { MATERIAL } from '../testing/material'
import { montarEditable } from '../testing/pagina'
import { simularSubida } from '../testing/subida'

vi.mock('@clerk/react', () => ({ useAuth: () => ({ userId: 'u1' }) }))
afterEach(() => vi.restoreAllMocks())

const URL_ENLACES = 'http://localhost:8000/api/v1/secciones/10/material/enlaces'

const semana2 = () => screen.getByRole('listitem', { name: 'Semana 2' })

function abrir() {
  fireEvent.click(
    within(semana2()).getByRole('button', { name: 'Agregar material' }),
  )
  return within(
    screen.getByRole('form', { name: 'Agregar material a la semana 2' }),
  )
}

const escribir = (campo: HTMLElement, value: string) =>
  fireEvent.change(campo, { target: { value } })

const elegirArchivo = (campo: HTMLElement, nombre: string) =>
  fireEvent.change(campo, {
    target: { files: [new File(['x'], nombre)] },
  })

it('publica un archivo en la semana, avisa y vuelve a leer', async () => {
  let lecturas = 0
  await montarEditable({
    leer: () => {
      lecturas++
      return MATERIAL
    },
  })
  const { enviado } = simularSubida()
  const form = abrir()
  const publicar = form.getByRole('button', { name: 'Publicar' })
  expect(publicar).toBeDisabled()
  escribir(form.getByLabelText('Título'), '  Guía  ')
  elegirArchivo(
    form.getByLabelText('Archivo', { selector: 'input[type=file]' }),
    'guia.pdf',
  )
  fireEvent.click(publicar)
  // Ya enviado no se puede cancelar.
  expect(form.getByRole('button', { name: 'Cancelar' })).toBeDisabled()

  expect(
    await screen.findByText('Material publicado en la semana 2.'),
  ).toBeInTheDocument()
  expect(enviado()).toMatchObject({
    seccionId: 10,
    campos: { tipo: 'archivo', semana: '2', titulo: 'Guía' },
  })
  expect(lecturas).toBe(2)
  expect(screen.queryByRole('form')).not.toBeInTheDocument()
})

it.each([
  ['Enlace', 'enlace', 'Dirección del enlace'],
  ['Grabación', 'grabacion', 'Enlace de la grabación'],
])('publica un %s', async (radio, tipo, etiqueta) => {
  const cuerpo = vi.fn()
  server.use(
    http.post(URL_ENLACES, async ({ request }) => {
      cuerpo(await request.json())
      return HttpResponse.json({}, { status: 201 })
    }),
  )
  await montarEditable()
  const form = abrir()
  fireEvent.click(form.getByRole('radio', { name: radio }))
  escribir(form.getByLabelText('Título'), 'Clase 2')
  escribir(form.getByLabelText(etiqueta), 'https://react.dev/learn')
  fireEvent.click(form.getByRole('button', { name: 'Publicar' }))
  expect(
    await screen.findByText('Material publicado en la semana 2.'),
  ).toBeInTheDocument()
  expect(cuerpo).toHaveBeenCalledWith({
    tipo,
    semana: 2,
    titulo: 'Clase 2',
    url: 'https://react.dev/learn',
  })
})

it('no deja publicar sin título, con uno repetido ni con una dirección mala', async () => {
  await montarEditable()
  fireEvent.click(
    within(screen.getByRole('listitem', { name: 'Semana 1' })).getByRole(
      'button',
      { name: 'Agregar material' },
    ),
  )
  const form = within(screen.getByRole('form'))
  fireEvent.click(form.getByRole('radio', { name: 'Enlace' }))
  const titulo = form.getByLabelText('Título')
  const direccion = form.getByLabelText('Dirección del enlace')
  const publicar = form.getByRole('button', { name: 'Publicar' })

  escribir(direccion, 'react.dev')
  expect(
    form.getByText('Escribe una dirección que empiece con https://'),
  ).toBeInTheDocument()
  escribir(direccion, 'https://react.dev')
  escribir(titulo, 'documentacion de react')
  expect(
    form.getByText('Ya hay un material con ese título en esa semana.'),
  ).toBeInTheDocument()
  expect(publicar).toBeDisabled()
  escribir(titulo, '')
  expect(form.getByText('Escribe un título.')).toBeInTheDocument()
  expect(publicar).toBeDisabled()
  escribir(titulo, 'Otro')
  expect(publicar).toBeEnabled()
})

it('el 422 del servidor sale en el archivo y se borra al elegir otro', async () => {
  await montarEditable()
  simularSubida(422, 'Formato no permitido. Usa PDF, PPTX, DOCX, XLSX o ZIP.')
  const form = abrir()
  const archivo = form.getByLabelText('Archivo', {
    selector: 'input[type=file]',
  })
  escribir(form.getByLabelText('Título'), 'Guía')
  elegirArchivo(archivo, 'guia.pdf')
  fireEvent.click(form.getByRole('button', { name: 'Publicar' }))
  expect(await form.findByText(/Formato no permitido/)).toBeInTheDocument()
  expect(archivo).toHaveAttribute('aria-invalid', 'true')

  elegirArchivo(archivo, 'otra.pdf')
  expect(form.queryByText(/Formato no permitido/)).not.toBeInTheDocument()
})

it('el 409 sale en el título y se borra al escribir; un 502 va a un aviso', async () => {
  await montarEditable()
  const repetido = 'Ya hay un material con ese título en esa semana.'
  const falso = simularSubida(409, repetido)
  const form = abrir()
  const titulo = form.getByLabelText('Título')
  escribir(titulo, 'Guía')
  elegirArchivo(
    form.getByLabelText('Archivo', { selector: 'input[type=file]' }),
    'guia.pdf',
  )
  fireEvent.click(form.getByRole('button', { name: 'Publicar' }))
  expect(await form.findByText(repetido)).toBeInTheDocument()
  expect(titulo).toHaveAttribute('aria-invalid', 'true')
  escribir(titulo, 'Guía 2')
  expect(form.queryByText(repetido)).not.toBeInTheDocument()

  falso.POST.mockResolvedValue({
    response: new Response(null, { status: 502 }),
    error: { detail: 'No se pudo subir el archivo. Inténtalo de nuevo.' },
  } as never)
  fireEvent.click(form.getByRole('button', { name: 'Publicar' }))
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'No se pudo subir el archivo. Inténtalo de nuevo.',
  )
})
