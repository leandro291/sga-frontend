import { fireEvent, render, screen, within } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { ALUMNOS, SECCIONES } from '../testing/horario-docente'
import type { ClaseDocente } from './detalle-clase-docente'
import { ListaClasesDocente } from './lista-clases-docente'

const clases: ClaseDocente[] = SECCIONES.slice(0, 1).flatMap((seccion) =>
  seccion.bloques.map((bloque, i) => ({ id: `c${i}`, seccion, bloque })),
)

it('una fila por clase, con el grupo «—» donde no hay y los alumnos de la sección', () => {
  render(
    <ListaClasesDocente clases={clases} alumnos={ALUMNOS} alElegir={vi.fn()} />,
  )
  const [cabecera, ...filas] = screen.getAllByRole('row')
  expect(cabecera).toHaveTextContent('CursoSecciónGrupoHorarioAulaAlumnos')
  expect(filas[0]).toHaveTextContent(
    'ISEE302 · Física II03S—(T) Vie 08:00 a 11:20Aula 10814',
  )
  expect(filas[1]).toHaveTextContent(
    'ISEE302 · Física II03S90G(L) Vie 11:20 a 13:00Lab. de Física 114',
  )
})

it('sin el conteo de alumnos sale «—» y pulsar el curso abre su detalle', () => {
  const alElegir = vi.fn()
  render(<ListaClasesDocente clases={clases} alElegir={alElegir} />)
  const [, fila] = screen.getAllByRole('row')
  expect(fila).toHaveTextContent('Aula 108—')
  fireEvent.click(
    within(fila).getByRole('button', { name: 'ISEE302 · Física II' }),
  )
  expect(alElegir).toHaveBeenCalledWith('c0')
})
