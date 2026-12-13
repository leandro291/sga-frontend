import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { HttpResponse, http } from 'msw'
import { MaterialSemanas } from '@/components/material/material-semanas'
import { server } from '@/testing/server'
import { useEdicion } from '../api/use-cambiar-material'
import { useMaterialDocente } from '../api/use-material-docente'
import { MATERIAL, URL_MATERIAL } from './material'

// Hace lo que la página: lee el material y pasa las acciones de verdad.
function Pagina({ indice }: { indice: number }) {
  const { data } = useMaterialDocente()
  const edicion = useEdicion()
  if (!data) return null
  return (
    <MaterialSemanas
      seccion={data.secciones[indice]}
      semanaActual={data.semana_actual}
      docente={data.docente}
      edicion={edicion}
    />
  )
}

/** Monta la sección `indice` en modo editable. `leer` es cada respuesta del GET. */
export async function montarEditable({
  indice = 0,
  leer = () => MATERIAL,
} = {}) {
  server.use(http.get(URL_MATERIAL, () => HttpResponse.json(leer())))
  render(
    <QueryClientProvider client={new QueryClient()}>
      <Pagina indice={indice} />
    </QueryClientProvider>,
  )
  await screen.findByRole('heading', { level: 2 })
}
