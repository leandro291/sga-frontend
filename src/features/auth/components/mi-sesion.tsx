import { useYo } from '../api/use-yo'
import { CerrarSesion } from './cerrar-sesion'

// Provisional: la 0.8 y la 1.1 la reemplazan con la barra y el inicio por rol.
export function MiSesion() {
  const { data } = useYo()
  if (!data) return null

  return (
    <section className="mx-auto max-w-md p-6">
      <h1 className="text-2xl font-bold text-marino">
        {data.nombres} {data.apellido_paterno} {data.apellido_materno}
      </h1>
      <p className="mt-2 text-texto-2">{data.roles.join(', ')}</p>
      <CerrarSesion />
    </section>
  )
}
