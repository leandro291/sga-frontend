import { Anuncios } from '@/components/anuncios'
import { ANUNCIOS } from '@/features/espacio-estudiante/utils/contenido'
import { montar } from './montar'

// Las tres diapositivas de ejemplo del carrusel del lienzo (#w-anun y #cm-anun).
montar(
  <main className="flex flex-col gap-8 p-8 max-lg:p-4">
    <Anuncios diapositivas={ANUNCIOS} />
  </main>,
)
