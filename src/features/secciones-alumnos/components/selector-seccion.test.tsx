import { fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { expect, it } from 'vitest'
import { SECCIONES } from '../testing/secciones'
import { SelectorSeccion } from './selector-seccion'

function Pantalla() {
  const [id, setId] = useState(SECCIONES[0].id)
  return <SelectorSeccion secciones={SECCIONES} elegida={id} alElegir={setId} />
}

const boton = (nombre: RegExp) => screen.getByRole('button', { name: nombre })

it('elegir una sección cambia la marcada', () => {
  render(<Pantalla />)
  expect(boton(/ISEE302/)).toHaveAttribute('aria-pressed', 'true')
  expect(boton(/01S/)).toHaveAttribute('aria-pressed', 'false')
  fireEvent.click(boton(/01S/))
  expect(boton(/01S/)).toHaveAttribute('aria-pressed', 'true')
  expect(boton(/ISEE302/)).toHaveAttribute('aria-pressed', 'false')
})

it('cada sección dice su curso, sus alumnos y sus días en texto', () => {
  render(<Pantalla />)
  expect(boton(/01S/)).toHaveTextContent('22 alumnos · Martes y miércoles')
  expect(boton(/ISEE302/)).toHaveTextContent('Física II')
  expect(boton(/ISEE302/)).toHaveTextContent('14 alumnos · Viernes')
})
