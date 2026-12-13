import { Tarjeta } from '@/components/tarjeta'
import { montar } from './montar'

// Caja y cabecera de las tarjetas de la portada, de #w-hoy y #im-hoy del lienzo.
montar(
  <main className="flex max-w-lg flex-col gap-8 p-8 max-lg:p-4">
    <Tarjeta id="m-sin" titulo="Sin dato a la derecha">
      <p className="p-4 text-15 lg:px-8 lg:py-6">Contenido de la tarjeta.</p>
    </Tarjeta>
    <Tarjeta
      id="m-con"
      titulo="Con dato a la derecha"
      extra={<span className="text-13 text-texto-2">Jue 3 dic · 11:20</span>}
    >
      <p className="p-4 text-15 lg:px-8 lg:py-6">Contenido de la tarjeta.</p>
    </Tarjeta>
  </main>,
)
