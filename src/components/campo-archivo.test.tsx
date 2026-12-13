import { fireEvent, render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { CampoArchivo } from './campo-archivo'

const elegir = (archivo: File) =>
  fireEvent.change(screen.getByLabelText('Archivo'), {
    target: { files: [archivo] },
  })

it.each([
  [
    'un .exe',
    new File(['x'], 'virus.exe'),
    'Formato no permitido. Usa PDF, PPTX, DOCX, XLSX o ZIP.',
  ],
  ['un vacío', new File([], 'vacio.pdf'), 'El archivo está vacío.'],
  [
    '10 MB + 1 byte',
    new File([new Uint8Array(10 * 1024 * 1024 + 1)], 'grande.zip'),
    'El archivo pesa más de 10 MB.',
  ],
])('rechaza %s con el texto del lienzo', (_, archivo, texto) => {
  const alCambiar = vi.fn()
  render(
    <CampoArchivo
      id="ms-file"
      etiqueta="Archivo"
      formatos={['PDF', 'PPTX', 'DOCX', 'XLSX', 'ZIP']}
      alCambiar={alCambiar}
    />,
  )
  elegir(archivo)
  const campo = screen.getByLabelText('Archivo')
  expect(campo).toHaveAttribute('aria-invalid', 'true')
  expect(campo).toHaveAccessibleDescription(texto)
  expect(alCambiar).toHaveBeenLastCalledWith(null)
})

it('un PDF válido llama a alCambiar y quita el error', () => {
  const alCambiar = vi.fn()
  render(
    <CampoArchivo
      id="ms-sil"
      etiqueta="Archivo"
      formatos={['PDF']}
      alCambiar={alCambiar}
    />,
  )
  elegir(new File(['x'], 'clase.docx'))
  expect(screen.getByLabelText('Archivo')).toHaveAccessibleDescription(
    'Formato no permitido. Usa un archivo PDF.',
  )
  const pdf = new File(['%PDF-1.7'], 'silabo.pdf')
  elegir(pdf)
  expect(alCambiar).toHaveBeenLastCalledWith(pdf)
  expect(screen.getByLabelText('Archivo')).toHaveAttribute(
    'aria-invalid',
    'false',
  )
})

it('acepta un archivo de 10 MB justos', () => {
  const alCambiar = vi.fn()
  render(
    <CampoArchivo
      id="ms-file"
      etiqueta="Archivo"
      formatos={['PDF', 'PPTX', 'DOCX', 'XLSX', 'ZIP']}
      alCambiar={alCambiar}
    />,
  )
  const justo = new File([new Uint8Array(10 * 1024 * 1024)], 'justo.zip')
  elegir(justo)
  expect(alCambiar).toHaveBeenLastCalledWith(justo)
  expect(screen.getByLabelText('Archivo')).toHaveAttribute(
    'aria-invalid',
    'false',
  )
})

it('la línea de error está siempre montada, vacía y anunciable', () => {
  render(
    <CampoArchivo
      id="ms-file"
      etiqueta="Archivo"
      formatos={['PDF']}
      alCambiar={vi.fn()}
    />,
  )
  const linea = document.getElementById('ms-file-error')
  expect(linea).toHaveAttribute('aria-live', 'polite')
  expect(linea).toBeEmptyDOMElement()
})
