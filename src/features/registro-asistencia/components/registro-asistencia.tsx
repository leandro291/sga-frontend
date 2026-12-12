import { type ReactNode, useRef, useState } from 'react'
import { Aviso, Avisos } from '@/components/aviso'
import { BandaVentana, BarraTitulo } from '@/components/banda-ventana'
import { Cargando, ErrorCarga, Vacio } from '@/components/estados'
import type { components } from '@/lib/api/schema'
import { foco } from '@/utils/estilos'
import { textoDiaCorto } from '@/utils/fecha'
import { useGuardarSesion, useSesion, useSesiones } from '../api/use-asistencia'
import {
  conBorrador,
  faltantesComoAsistio,
  type Marcas,
  sinMarcar,
} from '../utils/asistencia'
import {
  claveDe,
  estadoDe,
  horaLima,
  sesionInicial,
  textoRango,
  textoTipo,
} from '../utils/sesiones'
import { ListaAsistencia } from './lista-asistencia'
import { PanelSesiones } from './panel-sesiones'

type Seccion = components['schemas']['SeccionDocente']

// Sobre la banda marino (solo escritorio).
const BOTON_BANDA =
  'h-11 cursor-pointer rounded-lg border border-resalte bg-resalte px-4.5 font-semibold text-15 text-marino focus-visible:outline-2 focus-visible:outline-fondo focus-visible:outline-offset-2 aria-disabled:cursor-default aria-disabled:border-marino-2 aria-disabled:bg-transparent aria-disabled:text-sobre-marino-tenue'
const BOTON = `h-11 rounded-md border px-4 font-semibold text-15 ${foco}`
const PRINCIPAL = `${BOTON} border-accion bg-accion text-superficie aria-disabled:border-atenuado aria-disabled:bg-atenuado aria-disabled:text-texto-2`
const MODIFICAR = `${BOTON} border-accion bg-superficie text-marino-2`
const CANCELAR = `${BOTON} border-borde-campo bg-superficie text-texto aria-disabled:border-borde aria-disabled:text-texto-2`

type Props = {
  seccion: Seccion
  periodo: string
  docente?: string
  /** El selector de sección va antes del panel de sesiones. */
  selector: ReactNode
}

/** El último guardado rechazado: su sesión y el texto del aviso. */
type Fallo = { clave: string; titulo: string; detalle: string }

/** «Registro de Asistencia» de una sección: sesiones, marcado y guardado. */
export function RegistroAsistencia(props: Props) {
  // Por encima de la sección: el PUT puede fallar cuando ya se mira otra.
  const [fallo, setFallo] = useState<Fallo>()
  return (
    // `key`: la sesión elegida y el borrador son de cada sección.
    <DeSeccion
      key={props.seccion.id}
      {...props}
      fallo={fallo}
      alFallar={setFallo}
    />
  )
}

function DeSeccion({
  seccion,
  periodo,
  docente,
  selector,
  fallo,
  alFallar,
}: Props & { fallo?: Fallo; alFallar: (fallo?: Fallo) => void }) {
  const sesiones = useSesiones(seccion.id)
  const lista = sesiones.data?.sesiones
  const [elegida, setElegida] = useState<string>()
  const actual =
    lista?.find((s) => claveDe(s) === elegida) ??
    (lista && sesionInicial(lista))
  const clave = actual && claveDe(actual)
  // La inicial se fija al llegar: guardar cambia los estados y no debe mover la pantalla.
  if (clave && clave !== elegida) setElegida(clave)

  const detalle = useSesion(seccion.id, actual?.horario_id, actual?.semana)
  const { mutateAsync, guardando } = useGuardarSesion(seccion.id)
  // Por sesión. En una registrada, tener borrador (aunque vacío) es estar modificándola.
  const [borradores, setBorradores] = useState<Record<string, Marcas>>({})
  // Sesiones guardadas aquí: solo su mensaje lleva la hora; las demás, la fecha.
  const [guardadas, setGuardadas] = useState<Record<string, string>>({})
  const mensajeRef = useRef<HTMLParagraphElement>(null)

  // El detalle está más al día que la lista tras guardar.
  const sesion = detalle.data ?? actual
  const borrador = clave ? borradores[clave] : undefined
  const registrada = sesion?.estado === 'registrada'
  const editando = registrada && !!borrador
  const editable = sesion?.estado === 'pendiente' || editando

  const guardados = detalle.data?.alumnos ?? []
  const alumnos = conBorrador(guardados, borrador)
  const sin = sinMarcar(alumnos).length
  const hayCambios = alumnos.some((a, i) => a.estado !== guardados[i].estado)
  const puedeGuardar =
    editable &&
    !guardando &&
    alumnos.length > 0 &&
    sin === 0 &&
    (!editando || hayCambios)
  const textoGuardar = editando ? 'Guardar cambios' : 'Guardar asistencia'
  const cambiarBorrador = (marcas?: Marcas) =>
    setBorradores(({ [clave as string]: _, ...resto }) =>
      marcas ? { ...resto, [clave as string]: marcas } : resto,
    )
  const marcar = (marcas: Marcas) => cambiarBorrador({ ...borrador, ...marcas })
  // El botón pulsado desaparece: el foco pasa al mensaje para no quedarse en `body`.
  function modificar() {
    cambiarBorrador({})
    mensajeRef.current?.focus()
  }
  function cancelar() {
    // Con un PUT en vuelo no hay nada que descartar: se guardaría igual.
    if (guardando) return
    cambiarBorrador()
    if (fallo?.clave === clave) alFallar()
    mensajeRef.current?.focus()
  }
  function enviar() {
    if (!puedeGuardar || !actual) return
    const { horario_id, semana, fecha } = actual
    alFallar()
    // `mutateAsync` y no los callbacks de `mutate`: estos se pierden al cambiar de sección.
    mutateAsync({ horario_id, semana, alumnos }).then(
      () => {
        cambiarBorrador()
        setGuardadas((g) => ({
          ...g,
          [claveDe(actual)]: editando
            ? 'Cambios guardados'
            : 'Asistencia registrada',
        }))
        mensajeRef.current?.focus()
      },
      (error: Error) =>
        alFallar({
          clave: claveDe(actual),
          // Con código HTTP es el texto del servidor; sin él, no hubo respuesta.
          titulo:
            typeof error.cause === 'number'
              ? error.message
              : 'No se pudo conectar con la API.',
          // Con tipo y hora: un día puede tener más de un bloque.
          detalle: `Sesión del ${textoDiaCorto(fecha)} · ${textoTipo(actual)} · ${textoRango(actual)} · ${seccion.curso_codigo} ${seccion.seccion}.`,
        }),
    )
  }

  const recien = clave ? guardadas[clave] : undefined
  const [mensaje, color] = !sesion
    ? ['', '']
    : sesion.estado === 'programada'
      ? [
          `Esta sesión es el ${textoDiaCorto(sesion.fecha)}. Podrás registrarla ese día.`,
          'bg-atenuado text-texto-2',
        ]
      : editando
        ? [
            `Modificando la asistencia del ${textoDiaCorto(sesion.fecha)}.`,
            'bg-dorado-suave text-dorado-texto',
          ]
        : !detalle.data
          ? ['', '']
          : registrada
            ? [
                recien && detalle.data.registrada_en
                  ? `${recien} a las ${horaLima(detalle.data.registrada_en)}.`
                  : `Asistencia de la sesión del ${textoDiaCorto(sesion.fecha)}.`,
                'bg-exito-suave text-exito',
              ]
            : !alumnos.length
              ? ['', '']
              : sin
                ? [
                    `${sin > 1 ? `Faltan ${sin} alumnos` : 'Falta 1 alumno'} por marcar.`,
                    'bg-accion-suave text-marino-2',
                  ]
                : [
                    'Todos los alumnos están marcados.',
                    'bg-dorado-suave text-dorado-texto',
                  ]

  const estado = sesion && estadoDe(sesion)
  const datos: [string, string][] = [
    ['Sesión', sesion ? `${textoTipo(sesion)} · Semana ${sesion.semana}` : '—'],
    ['Fecha', sesion ? textoDiaCorto(sesion.fecha) : '—'],
    ['Horario', sesion ? textoRango(sesion) : '—'],
    ['Aula', sesion?.aula ?? '—'],
    ['Docente', docente ?? '—'],
    ['Alumnos', detalle.data ? String(alumnos.length) : '—'],
    [
      'Marcados',
      detalle.data ? `${alumnos.length - sin} de ${alumnos.length}` : '—',
    ],
  ]

  // Los botones de guardar, modificar y cancelar: en la barra de la tabla (escritorio) y al pie
  // (celular). Solo al pie sale «Guardar» desactivado en una sesión programada, como en el lienzo.
  const acciones = (clases: string, conBloqueada?: boolean) => (
    <>
      {registrada && !editando && (
        <button
          type="button"
          onClick={modificar}
          className={`${MODIFICAR} ${clases}`}
        >
          Modificar asistencia
        </button>
      )}
      {(editable || (conBloqueada && sesion?.estado === 'programada')) && (
        // `aria-disabled` y no `disabled`: el foco no se pierde al guardar.
        <button
          type="button"
          aria-disabled={!puedeGuardar}
          onClick={enviar}
          className={`${PRINCIPAL} ${clases}`}
        >
          {textoGuardar}
        </button>
      )}
      {editando && (
        <button
          type="button"
          aria-disabled={guardando}
          onClick={cancelar}
          className={`${CANCELAR} ${clases}`}
        >
          Cancelar
        </button>
      )}
    </>
  )

  return (
    <>
      <BandaVentana
        carpeta="Gestión Educativa"
        titulo={`Registro de Asistencia · ${seccion.curso_codigo} ${seccion.curso_nombre} ${seccion.seccion}`}
        estado={estado}
      >
        {sesion && (
          <button
            type="button"
            aria-disabled={!puedeGuardar}
            onClick={enviar}
            className={BOTON_BANDA}
          >
            {textoGuardar}
          </button>
        )}
      </BandaVentana>
      <BarraTitulo
        titulo="Registro de Asistencia"
        detalle={
          sesion
            ? `${textoDiaCorto(sesion.fecha)} · ${textoRango(sesion)} · ${sesion.aula}`
            : `${seccion.curso_codigo} ${seccion.seccion} · ${periodo}`
        }
      />
      <Avisos>
        {fallo && (
          <Aviso
            tono="peligro"
            titulo={fallo.titulo}
            detalle={fallo.detalle}
            alCerrar={() => alFallar()}
          />
        )}
      </Avisos>

      <dl className="grid grid-cols-[repeat(auto-fit,minmax(10rem,1fr))] gap-x-8 gap-y-4 border-borde border-b bg-superficie px-8 py-5.5 max-lg:hidden">
        {datos.map(([etiqueta, valor]) => (
          <div key={etiqueta} className="flex flex-col gap-0.5">
            <dt className="text-13 text-texto-2">{etiqueta}</dt>
            <dd className="font-medium text-15 tabular-nums">{valor}</dd>
          </div>
        ))}
      </dl>

      <div className="flex flex-col lg:gap-5.5 lg:px-8 lg:pt-7 lg:pb-12">
        {selector}
        {sesiones.isPending ? (
          <Cargando />
        ) : !lista ? (
          <ErrorCarga
            mensaje="No se pudieron cargar las sesiones."
            alReintentar={() => sesiones.refetch()}
          />
        ) : !actual ? (
          <Vacio mensaje="No hay sesiones en esta sección." />
        ) : (
          <>
            <PanelSesiones
              sesiones={lista}
              actual={actual}
              alElegir={setElegida}
            />
            {/* Siempre montado: es región viva y recibe el foco. */}
            <p
              ref={mensajeRef}
              tabIndex={-1}
              role="status"
              className={
                mensaje
                  ? `rounded-md px-4.5 py-4 text-15 leading-6 max-lg:m-4 ${foco} ${color}`
                  : 'sr-only'
              }
            >
              {mensaje}
            </p>
            {detalle.isPending ? (
              <Cargando />
            ) : !detalle.data ? (
              <ErrorCarga
                mensaje="No se pudo cargar la sesión."
                alReintentar={() => detalle.refetch()}
              />
            ) : (
              <>
                <ListaAsistencia
                  key={clave}
                  alumnos={alumnos}
                  editable={editable}
                  ocupada={guardando}
                  alMarcar={(id, marca) => marcar({ [id]: marca })}
                  alMarcarFaltantes={() =>
                    marcar(faltantesComoAsistio(alumnos))
                  }
                  acciones={
                    <span className="contents max-lg:hidden">
                      {acciones('')}
                    </span>
                  }
                />
                <div className="sticky bottom-0 mt-4 flex gap-2 border-borde border-t bg-superficie px-4 py-3 lg:hidden">
                  {acciones('flex-1', true)}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </>
  )
}
