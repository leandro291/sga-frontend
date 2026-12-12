import { type ReactNode, useId, useState } from 'react'
import { Aviso, Avisos } from '@/components/aviso'
import { BandaVentana, BarraTitulo } from '@/components/banda-ventana'
import type { TonoEstado } from '@/components/chip-estado'
import { Cargando, ErrorCarga } from '@/components/estados'
import type { components } from '@/lib/api/schema'
import { foco } from '@/utils/estilos'
import { useExcelNotas, useNotas, usePublicarUnidad } from '../api/use-notas'
import {
  type Borrador,
  cambiosDe,
  fechaCorta,
  type Registro,
} from '../utils/notas'
import { ConfirmarPublicacion } from './confirmar-publicacion'
import { FormulaCalificacion } from './formula-calificacion'
import { NotasPorAlumno, type Publicacion } from './notas-por-alumno'

type Seccion = components['schemas']['SeccionDocente']
type Pestana = 'notas' | 'formula'

// Botón sobre la banda marino (solo escritorio), como el de «Programación Horaria».
const BOTON_BANDA =
  'h-11 cursor-pointer rounded-lg border border-sobre-marino-tenue px-4.5 font-semibold text-15 text-fondo hover:bg-fondo/10 focus-visible:outline-2 focus-visible:outline-fondo focus-visible:outline-offset-2 aria-disabled:cursor-progress aria-disabled:text-sobre-marino-tenue'

const SIN_GUARDAR = 'Guarda tus cambios antes de publicar.'
const SIN_ALUMNOS = 'No hay alumnos en esta sección.'

/** Borrador con una unidad abierta; con el acta cerrada, «Acta cerrada»; si no, «Publicada» (todas lo están) o «Cerrada» (vencida sin publicar). */
function estadoDe(registro: Registro): { tono: TonoEstado; texto: string } {
  if (registro.evaluaciones.some((e) => e.editable))
    return { tono: 'borrador', texto: 'Borrador' }
  if (registro.acta_cerrada) return { tono: 'pendiente', texto: 'Acta cerrada' }
  const conNotas = registro.unidades.filter((u) =>
    registro.evaluaciones.some((e) => e.unidad === u.numero),
  )
  return conNotas.length && conNotas.every((u) => u.publicada)
    ? { tono: 'exito', texto: 'Publicada' }
    : { tono: 'aviso', texto: 'Cerrada' }
}

/** «Registro de Notas» de una sección: datos, pestañas «Notas por alumno» y «Fórmula de calificación». Se monta con `key` por sección. */
export function RegistroNotas({
  seccion,
  periodo,
  docente,
  selector,
}: {
  seccion: Seccion
  periodo: string
  docente?: string
  /** El selector de sección va entre los datos y la tabla. */
  selector: ReactNode
}) {
  const id = useId()
  const notas = useNotas(seccion.id)
  const excel = useExcelNotas(seccion.id)
  const publicarUnidad = usePublicarUnidad(seccion.id)
  const [confirmando, setConfirmando] = useState(false)
  // El borrador vive aquí, no en la pestaña: cambiar de pestaña no lo pierde.
  const [borrador, setBorrador] = useState<Borrador>({})
  const [pestana, setPestana] = useState<Pestana>('notas')

  const registro = notas.data
  const estado = registro && estadoDe(registro)
  const titulo = `${seccion.curso_codigo} ${seccion.curso_nombre} ${seccion.seccion}`
  const bajarExcel = () =>
    excel.mutate(`Notas_${seccion.curso_codigo}_${seccion.seccion}.xlsx`)
  const abierta = registro?.evaluaciones.find((e) => e.editable)
  const plazo = registro?.unidades.find(
    (u) => u.numero === abierta?.unidad,
  )?.limite
  // Se publica la unidad vigente (`abierta`) sin nada pendiente de guardar; las notas que falten cuentan 0.
  const cambios = registro && cambiosDe(registro, borrador)
  const sinGuardar =
    !!cambios && (cambios.celdas.length > 0 || cambios.invalidos.size > 0)
  const sinAlumnos = registro?.alumnos.length === 0
  const faltantes =
    registro?.unidades.find((u) => u.numero === abierta?.unidad)
      ?.notas_faltantes ?? 0
  const publicacion: Publicacion | undefined = abierta && {
    texto: `Publicar Unidad ${abierta.unidad}`,
    puede: !sinGuardar && !sinAlumnos && !publicarUnidad.isPending,
    motivo: sinGuardar ? SIN_GUARDAR : sinAlumnos ? SIN_ALUMNOS : undefined,
    idMotivo: `${id}-motivo`,
    alPulsar: () => {
      if (sinGuardar || sinAlumnos || publicarUnidad.isPending) return
      publicarUnidad.reset()
      // El botón de la banda también se ve desde «Fórmula»: el aviso y el error van en «Notas por alumno».
      setPestana('notas')
      setConfirmando(true)
    },
  }
  const datos: [string, string][] = [
    ['Periodo', periodo],
    ['Curso', `${seccion.curso_codigo} · ${seccion.curso_nombre}`],
    ['Sección', seccion.seccion],
    ['Docente', docente ?? '—'],
    [
      'Por registrar',
      registro
        ? registro.evaluaciones
            .filter((e) => e.editable)
            .map((e) => e.nombre.replace('Práctica calificada 1 · ', ''))
            .join(', ') || '—'
        : '—',
    ],
    ['Plazo para publicar', plazo ? fechaCorta(plazo) : '—'],
    ['Alumnos', String(registro?.resumen.alumnos ?? seccion.alumnos)],
    [
      'Notas registradas',
      registro
        ? `${registro.resumen.registradas} de ${registro.resumen.esperadas}`
        : '—',
    ],
  ]

  const pestanas: [Pestana, string][] = [
    ['notas', 'Notas por alumno'],
    ['formula', 'Fórmula de calificación'],
  ]
  // Flechas, Inicio y Fin cambian de pestaña, como pide el patrón de pestañas.
  function teclado(tecla: string) {
    const i = pestanas.findIndex(([p]) => p === pestana)
    const siguiente =
      tecla === 'ArrowRight'
        ? (i + 1) % pestanas.length
        : tecla === 'ArrowLeft'
          ? (i - 1 + pestanas.length) % pestanas.length
          : tecla === 'Home'
            ? 0
            : tecla === 'End'
              ? pestanas.length - 1
              : -1
    if (siguiente < 0) return
    setPestana(pestanas[siguiente][0])
    document.getElementById(`${id}-${pestanas[siguiente][0]}`)?.focus()
  }

  return (
    <>
      <BandaVentana
        carpeta="Gestión Educativa"
        titulo={`Registro de Notas · ${titulo}`}
        estado={estado}
      >
        {publicacion?.motivo && (
          <span
            id={`${id}-motivo-banda`}
            className="text-15 text-sobre-marino-tenue"
          >
            {publicacion.motivo}
          </span>
        )}
        {publicacion && (
          <button
            type="button"
            aria-disabled={!publicacion.puede}
            aria-describedby={
              publicacion.motivo ? `${id}-motivo-banda` : undefined
            }
            onClick={publicacion.alPulsar}
            className={
              publicacion.puede
                ? 'h-11 cursor-pointer rounded-lg border border-resalte bg-resalte px-4.5 font-semibold text-15 text-marino focus-visible:outline-2 focus-visible:outline-fondo focus-visible:outline-offset-2'
                : BOTON_BANDA
            }
          >
            {publicacion.texto}
          </button>
        )}
        {registro && (
          // aria-disabled y no `disabled`: el foco no se pierde mientras baja.
          <button
            type="button"
            aria-disabled={excel.isPending}
            onClick={() => {
              if (!excel.isPending) bajarExcel()
            }}
            className={BOTON_BANDA}
          >
            Exportar a Excel
          </button>
        )}
      </BandaVentana>
      <BarraTitulo
        titulo="Registro de Notas"
        detalle={`${seccion.curso_codigo} ${seccion.seccion} · ${periodo}`}
        estado={estado}
      />
      <Avisos>
        {excel.isError && (
          <Aviso
            tono="peligro"
            titulo="No se pudo descargar las notas."
            alCerrar={excel.reset}
          />
        )}
      </Avisos>

      {registro && abierta && (
        <ConfirmarPublicacion
          unidad={abierta.unidad}
          alumnos={registro.alumnos.length}
          faltantes={faltantes}
          abierto={confirmando}
          alCerrar={() => setConfirmando(false)}
          alConfirmar={() => {
            setConfirmando(false)
            publicarUnidad.mutate(abierta.unidad)
          }}
        />
      )}

      <dl className="grid grid-cols-[repeat(auto-fit,minmax(10.5rem,1fr))] gap-x-8 gap-y-4 border-borde border-b bg-superficie px-8 py-5.5 max-lg:hidden">
        {datos.map(([etiqueta, valor]) => (
          <div key={etiqueta} className="flex flex-col gap-0.5">
            <dt className="text-13 text-texto-2">{etiqueta}</dt>
            <dd className="font-medium text-15 tabular-nums">{valor}</dd>
          </div>
        ))}
      </dl>

      <div className="lg:flex lg:flex-col lg:gap-7 lg:px-8 lg:pt-7 lg:pb-12">
        {selector}
        <section className="max-lg:m-4 max-lg:mb-4 overflow-hidden rounded-lg border border-borde bg-superficie">
          <div
            role="tablist"
            aria-label="Detalle del registro"
            className="flex gap-1.5 border-borde border-b px-4"
          >
            {pestanas.map(([p, texto]) => (
              <button
                key={p}
                id={`${id}-${p}`}
                type="button"
                role="tab"
                aria-selected={pestana === p}
                aria-controls={`${id}-panel-${p}`}
                tabIndex={pestana === p ? 0 : -1}
                onClick={() => setPestana(p)}
                onKeyDown={(e) => teclado(e.key)}
                className={`h-13 border-0 border-b-3 bg-transparent px-4 font-semibold text-15 ${foco} ${
                  pestana === p
                    ? 'border-resalte text-marino'
                    : 'border-transparent text-texto-2'
                }`}
              >
                {texto}
              </button>
            ))}
          </div>
          <div
            role="tabpanel"
            id={`${id}-panel-notas`}
            aria-labelledby={`${id}-notas`}
            hidden={pestana !== 'notas'}
          >
            {notas.isPending ? (
              <Cargando />
            ) : !registro ? (
              <ErrorCarga
                mensaje="No se pudieron cargar las notas."
                alReintentar={() => notas.refetch()}
              />
            ) : (
              <NotasPorAlumno
                seccionId={seccion.id}
                registro={registro}
                borrador={borrador}
                alEscribir={(k, texto) =>
                  setBorrador((b) => ({ ...b, [k]: texto }))
                }
                alGuardado={() => setBorrador({})}
                alVerFormula={() => setPestana('formula')}
                excel={{ alPulsar: bajarExcel, ocupado: excel.isPending }}
                publicacion={publicacion}
                publicada={publicarUnidad.isSuccess}
                errorPublicar={publicarUnidad.error}
              />
            )}
          </div>
          {/* Montada siempre: cambiar de pestaña no descarta su borrador. */}
          <div
            role="tabpanel"
            id={`${id}-panel-formula`}
            aria-labelledby={`${id}-formula`}
            hidden={pestana !== 'formula'}
          >
            <FormulaCalificacion seccionId={seccion.id} />
          </div>
        </section>
      </div>
    </>
  )
}
