import { CampoArchivo } from '@/components/campo-archivo'
import { montar } from './montar'

// Los dos usos de MaterialSemanas.dc.html (ms-file y ms-sil), dentro de su recuadro.
const recuadro =
  'rounded-lg border border-dorado border-dashed bg-dorado-suave p-4'

montar(
  <main className="flex max-w-xl flex-col gap-6 p-8 max-lg:p-4">
    <h1 className="font-semibold text-20 text-marino">Campo de archivo</h1>
    <div className={recuadro}>
      <CampoArchivo
        id="ms-file"
        etiqueta="Archivo"
        formatos={['PDF', 'PPTX', 'DOCX', 'XLSX', 'ZIP']}
        alCambiar={(archivo) => console.info('Archivo:', archivo)}
      />
    </div>
    <div className={recuadro}>
      <CampoArchivo
        id="ms-sil"
        etiqueta="Archivo PDF del sílabo"
        formatos={['PDF']}
        alCambiar={(archivo) => console.info('Sílabo:', archivo)}
      />
    </div>
  </main>,
)
