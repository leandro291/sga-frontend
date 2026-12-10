import { fireEvent, render, screen, within } from '@testing-library/react'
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

it('en el celular la elegida va en marino con el código tenue; las otras con borde de campo', () => {
  render(<Pantalla />)
  const elegida = boton(/ISEE302/)
  expect(elegida).toHaveClass('border-marino', 'bg-marino', 'text-fondo')
  // El dorado queda solo en las tarjetas de escritorio.
  expect(elegida).toHaveClass('lg:border-dorado', 'lg:bg-dorado-suave')
  expect(within(elegida).getByText('ISEE302')).toHaveClass(
    'text-sobre-marino-tenue',
  )
  const otra = boton(/01S/)
  expect(otra).toHaveClass('border-borde-campo', 'bg-superficie')
  expect(otra).not.toHaveClass('bg-marino')
  expect(within(otra).getByText('ISEE504')).toHaveClass('text-texto-2')
})
