import { Cargando, ErrorCarga, Vacio } from '@/components/estados'
import { montar } from './montar'

const tarjeta = 'rounded-lg border border-borde bg-superficie'

montar(
  <main className="flex flex-col gap-7 p-8 max-lg:p-4">
    <h1 className="font-semibold text-20 text-marino">Estados</h1>
    <section className={tarjeta}>
      <Cargando />
    </section>
    <section className={tarjeta}>
      <ErrorCarga
        mensaje="No se pudo conectar con la API."
        alReintentar={() => window.alert('Reintentar')}
      />
    </section>
    <section className={tarjeta}>
      <Vacio
        mensaje="Ningún curso coincide con el filtro."
        accion={{
          texto: 'Quitar filtros',
          alPulsar: () => window.alert('Quitar filtros'),
        }}
      />
    </section>
  </main>,
)
