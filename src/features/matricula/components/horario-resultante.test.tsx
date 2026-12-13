import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { curso, grupo, L, MATRICULA, T } from '../testing/matricula'
import { HorarioResultante } from './horario-resultante'

// ISEE601 01S con su grupo 90G (L el miércoles) y el 91G (L el viernes).
const L91 = { ...L, dia: 5 }
const ISEE601 = curso('ISEE601', {
  elegida: { seccion: 6011, grupo: 6111 },
  secciones: [
    {
      id: 6011,
      codigo: '01S',
      libres: 21,
      cupo: 22,
      bloques: [T],
      grupos: [grupo(6111, '90G', 10), grupo(6112, '91G', 11, L91)],
    },
  ],
})

it('solo sale el grupo elegido, con «Sec. 01S · 90G» de aula', () => {
  render(<HorarioResultante matricula={{ ...MATRICULA, cursos: [ISEE601] }} />)
  expect(
    screen.getAllByRole('article', {
      name: /Laboratorio, Miércoles.*Sec. 01S · 90G/,
    }),
  ).toHaveLength(1)
  expect(screen.queryByRole('article', { name: /Viernes/ })).toBeNull()
})

it('sin cursos elegidos invita a elegir', () => {
  render(
    <HorarioResultante
      matricula={{ ...MATRICULA, cursos: [curso('ISEE601')] }}
    />,
  )
  expect(
    screen.getByText('Elige un curso para ver tu horario.'),
  ).toBeInTheDocument()
})
