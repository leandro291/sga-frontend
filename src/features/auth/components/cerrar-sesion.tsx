import { useClerk } from '@clerk/react'

export function CerrarSesion({ texto = 'Cerrar sesión' }: { texto?: string }) {
  const { signOut } = useClerk()
  return (
    <button
      type="button"
      onClick={() => signOut()}
      className="mt-4 h-11 rounded-md bg-accion px-4 font-bold text-superficie focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accion"
    >
      {texto}
    </button>
  )
}
