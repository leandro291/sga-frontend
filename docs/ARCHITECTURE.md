# ARCHITECTURE · sga-frontend

Cómo está hecho el frontend y por qué. Qué hace el sistema (requisitos RF-xx y flujos) está en el
[SYSTEM-DESIGN del backend](https://github.com/leandro291/sga-backend/blob/develop/docs/SYSTEM-DESIGN.md).
Instalación y comandos: [SETUP.md](SETUP.md). Colores, letra y espacios: [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md).

Si este documento y el código difieren, manda el código (`src/`, `package.json`, `biome.json`) y se corrige el documento.

## Capas

Basada en Bulletproof React. El código solo se importa en una dirección:

```
shared  →  features  →  app
```

- **shared** (`components`, `hooks`, `lib`, `types`, `utils`, `config`, `stores`): no importa de `features` ni de `app`.
- **features**: importan de `shared`; nunca de `app` ni de otra feature.
- **app**: compone features y shared. Si dos features deben trabajar juntas, se juntan en `app/routes`.

Dentro de una feature se importa con rutas relativas; entre capas, siempre con el alias `@/` (→ `src/`). Así
`@/features/**` queda prohibido en todo el código de las features y ninguna importa de otra.

## Estructura de `src`

Lo marcado con (*) todavía no existe: se crea cuando una pantalla lo necesite.

```
src
├── app
│   ├── routes/            # rutas de TanStack Router (archivos); aquí se arman las páginas
│   ├── routeTree.gen.ts   # generado por el plugin (no se edita)
│   ├── app.tsx            # AppProvider + RouterProvider con la sesión de Clerk en el contexto
│   ├── provider.tsx       # ClerkProvider (por fuera) + QueryClientProvider
│   └── router.tsx         # crea el router
├── assets/                # (*) imágenes y archivos estáticos
├── components/            # compartidos: chip-estado, estados, aviso, globo, icono-tono, tabla, visor-pdf, horario-semanal, banda-ventana, campo-archivo, tarjeta, clases-de-hoy, anuncios, logo-sga, pestanas-registro
│   ├── material/          # MaterialSemanas (sílabo y material en 16 semanas) y lo que solo él usa; su entrada es `material-semanas.tsx`
│   └── ui/                # (*) componentes de shadcn/ui
├── config/env.ts          # variables VITE_* validadas con Zod al arrancar
├── features/              # una carpeta por funcionalidad (hoy salud, auth, barra-sga, matricula, espacio-estudiante, espacio-docente, constancias, deudas-pagos, mis-cursos, horarios, material-clase, secciones-alumnos, registro-notas, merito, registro-asistencia, asistencia, calificaciones y plan-academico)
├── hooks/                 # (*)
├── lib/
│   ├── api/               # client.ts (openapi-fetch + $api + token) y schema.d.ts generado
│   └── utils.ts           # cn() de shadcn
├── main.tsx               # punto de entrada: monta `App`
├── stores/                # (*) Zustand
├── testing/               # setup.ts (MSW) y server.ts
├── types/                 # (*)
└── utils/                 # fecha.ts: textos de fechas «AAAA-MM-DD» (plazo, día, día corto, día con mes abreviado y fecha corta «26 mar 2027»), sin zona horaria (el día de la semana sale de `Date.UTC`); horario.ts: textos de un bloque de clase (hora y aula); estilos.ts: el foco visible de botones y enlaces; notas.ts: `NOTA_MINIMA` (11) y `claseNota` (color de una nota), compartidos por `secciones-alumnos`, `registro-notas` y `calificaciones`; texto.ts: `normalizar` (minúsculas y sin tildes) para buscar; moneda.ts: `soles()` («S/ 120.00») y `DERECHO_MATRICULA`
e2e/                       # (*) Playwright, fuera de src
muestras/                  # una página por componente de components/, solo en desarrollo (no llega a dist/)
└── lienzo/                # fragmento del lienzo de cada pieza, solo de referencia (Biome lo ignora)
Dockerfile                 # imagen: compila con pnpm y sirve dist/ con nginx (SETUP §7)
nginx.conf                 # fallback de la SPA: lo que no es un archivo devuelve index.html
vercel.json                # en línea: ese mismo fallback y despliegue solo de `main` (SETUP §10)
```

Una feature trae solo las carpetas que necesita (`api/`, `components/`, `hooks/`, `stores/`, `testing/`, `types/`, `utils/`).
`src/features/salud` es el ejemplo completo: `api/use-salud.ts`, `components/estado-salud.tsx` y su prueba.
Nombres de features en español y archivos en kebab-case.

## Features

| Feature | Para qué | Módulo del backend |
|---|---|---|
| `salud` (existe) | estado de la API y la base de datos | ninguno: `GET /api/v1/salud` vive en `app/api/router.py` |
| `auth` (existe) | inicio de sesión, sesión y roles (`GET /api/v1/yo`). La pantalla `/ingresar` es `PortadaIngreso` (recibe el formulario como `children`): marca, título y formulario centrados, con la mesa de ayuda al pie, sobre `FondoFortaleza` (SVG decorativo de la Fortaleza del Real Felipe: desde `lg` llena la pantalla; en el celular va entre el título y el formulario). El formulario es propio (`components/formulario-ingreso.tsx`, con `paso-codigo`, `recuperar-clave`, `vuelta-google` y `campo-clave`; lo común en `piezas-ingreso`), y los errores de Clerk se traducen en `utils/errores-ingreso.ts`; ver «Clerk con TanStack Router». `testing/clerk-falso.ts` simula `@clerk/react`. Referencias: `muestras/lienzo/ingresar.html` y `acceso.html` (sus cabeceras dicen en qué se apartan) | `identidad` |
| `barra-sga` (existe) | barra superior, menú Aplicación, alertas fijas, ayuda, perfil y pestañas; cabecera y menú del celular | ninguno: recibe la persona de `/yo` por props |
| `espacio-estudiante` (existe) | portada `/` del estudiante: «Mis clases de hoy» y «Mi matrícula» (`GET /api/v1/estudiante/inicio`, el back manda el estado de cada clase), más anuncios, accesos y «Mi último trámite» de texto fijo (`utils/contenido.ts`); «Mis clases de hoy» (`components/clases-de-hoy.tsx`) enlaza a `/horario`, haya clases o no, con el `pie` que le pasa `EspacioEstudiante`; `Anuncios` (`components/anuncios.tsx`) recibe sus `diapositivas` de `utils/contenido.ts`; el botón de la constancia lo recibe por la prop `imprimir` de `EspacioEstudiante` y `MiMatricula`, que `app/routes/_auth/index.tsx` arma con `ImprimirConstancia`; las pruebas de `ClasesDeHoy` y `Anuncios` viven aquí, con los datos de esta feature | `matricula` |
| `espacio-docente` (existe) | portada `/` del docente, tarjeta 5.1 (`GET /api/v1/docente/inicio`, una sola llamada con `useInicioDocente`; el back manda el estado de las clases y de los eventos, el front no lee su reloj; cada `SeccionDelDocente` trae `curso_codigo` y sus `bloques` con aula). Escritorio, dos columnas; a la izquierda, «Anuncios académicos» y «Mis secciones · {periodo}» (`MisSecciones`: `Tabla` con Curso, Horario con una línea por bloque y aula, y los accesos Notas, Asistencia y Material); a la derecha, «Mis clases de hoy» (`ClasesDeHoy` con `TomarAsistencia` de `pie`: enlace solo con una clase «ahora» y la ruta de asistencia) y «Calendario académico» (`CalendarioAcademico`: los eventos del periodo con bloque de día y mes y el estado escrito en la nota). Celular, una columna: `ClaseDeAhora` («Tu clase de ahora», tarjeta marino con `TomarAsistencia variante="boton"`; no se pinta sin clase «ahora»), anuncios, `NotasUnidad4` (una fila-enlace por sección hacia notas, con «Plazo: 18 dic») y el calendario. `EspacioDocente` deja en el DOM el orden del celular y el del escritorio a la vez y oculta lo de un solo ancho con `max-lg:hidden` / `lg:hidden`, sin `order-*`: así el Tab sigue el orden visual en los dos anchos. Anuncios y plazo son texto fijo (`utils/contenido.ts`). Los accesos sin pantalla salen atenuados y sin enlace: `app/routes/_auth/index.tsx` lee `ruta` de las ventanas `dnotas`, `dasis` y `dmat` de `CARPETAS.docente` y se las pasa a `EspacioDocente` (`rutas`), así que se encienden solos cuando exista la ruta en `catalogo.ts`. Referencia del lienzo: `muestras/lienzo/espacio-docente.html` | `programacion` |
| `mis-cursos` (existe) | `/cursos` del estudiante: los cursos del periodo actual y de los pasados con matrícula completada (sección, fechas, docente, horario con aula, estado, enlace al aula virtual y, solo en el periodo en curso, a su sílabo y material y a su asistencia: `/material?curso=` y `/asistencia?curso=`; la banda trae además un botón a `/material`). `useCursos` (`GET /api/v1/estudiante/cursos`, con `fetchClient`) trae todos esos periodos de una vez; `MisCursos` filtra con un `<select>` nativo («Periodo»; marca el actual y, en uno pasado, ofrece volver a él) y pinta tabla (escritorio) o tarjetas (celular). El periodo elegido vive en `useState` de `app/routes/_auth/cursos.tsx`, que abre en el periodo en curso (si no hay, el primero); no va en la URL | `matricula` |
| `plan-academico` (existe) | `/plan` del estudiante, «Plan Académico» (9.1): `usePlanAcademico` (`GET /api/v1/estudiante/plan-academico`, con `fetchClient` y el código HTTP en `error.cause`) trae el plan, los planes de la carrera, el resumen, `ciclos[]`, los cursos con su estado y las equivalencias de una vez; el detalle se arma en el front sobre esos datos, sin calcular estados, créditos ni promedios. El plan que se ve va en la URL (`/plan?plan=<id>`, con `validateSearch` en `app/routes/_auth/plan.tsx`; sin él, o si es el propio o no está en la lista, el del alumno). `PlanAcademico` (escritorio, `max-lg:hidden`) pinta `PlanesDeEstudio` (los planes de la carrera: se elige por el enlace del nombre o con un clic en la fila; el que se ve va marcado y el propio dice «Tu plan»), la cabecera «Ingreso · Ciclo actual · Sede» con el resumen del servidor (`cursos_total` y `cursos_aprobados` cuentan solo obligatorios; los electivos van aparte en créditos), las pestañas «Cursos del plan» (`CursosPorCiclo`: «Expandir/Contraer todos los ciclos» y tabla agrupada por ciclos plegables, propia y no `Tabla`) y «Equivalencias con el plan 2026» (`Equivalencias`; sin `equivalencias` la pestaña no sale) y el detalle del curso (`DetalleCurso` en `PanelCurso` desde `xl` y `HojaCurso` por debajo; «Es requisito de» invierte `requisitos`). `PlanMovil` (`lg:hidden`): tira de ciclos y una tarjeta por curso. `HojaImpresa` (`hidden print:block`) sale con «Imprimir plan» (`window.print()`, el resto de la página lleva `print:hidden`). **Otro plan:** `useCursosDePlan` (`GET /api/v1/estudiante/planes/{plan_id}`, se pide solo al elegirlo) trae sus ciclos y cursos; la tarjeta dice «Estás viendo el …» con «Volver a tu plan» en vez del resumen, queda la sola pestaña «Cursos del plan», sin estados ni equivalencias, con carga, error y vacío propios. «Imprimir plan» y `PlanMovil` muestran siempre el propio. El curso elegido y los ciclos abiertos viven en `useState`, no en la URL, y se reinician al cambiar de plan. `ChipEstado` suma el tono `habilitado`. Referencia del lienzo: `muestras/lienzo/plan-academico.html` | `evaluacion`, `planes_estudio` |
| `secciones-alumnos` (existe) | `/secciones` del docente, «Secciones y alumnos» (solo lectura): `useSecciones` (`GET /api/v1/docente/secciones`, sus secciones del periodo en curso) y `useAlumnos(id)` (`GET /api/v1/secciones/{id}/alumnos`, se pide al elegir la sección y solo con `id`), los dos con `fetchClient` y el código HTTP en `error.cause`. `SelectorSeccion` (botones `aria-pressed`: tarjetas con borde dorado en escritorio; chips en el celular, con la elegida en marino), `ResumenSeccion` (alumnos, asistencia promedio, promedio parcial —«de la sección» solo en escritorio—, clases registradas) y `ListaAlumnos` (buscador por nombre o código sin tildes, con conteo; `Tabla` en escritorio; tarjetas en el celular con el promedio junto al nombre, U1 a U4 en una fila de cuatro, y código · faltas · %). El front no calcula promedios ni porcentajes: los muestra como llegan; nota < 11 en `peligro` y «—» si no hay (con «Sin registrar» solo para lectores). La sección elegida vive en `useState` de `app/routes/_auth/secciones.tsx` (abre en la primera) y no va en la URL. Sin enlaces a «Tomar asistencia» ni «Registro de Notas» (sus ventanas no existen) ni a «Material de clase» (existe en `/material-clase`, pero esta pantalla no la enlaza) | `evaluacion`, `asistencia` |
| `horarios` (existe) | `/horario` de los dos roles, «Programación Horaria» (4.2 el estudiante, 5.3 el docente; `app/routes/_auth/horario.tsx` elige por `rolDe` entre `HorarioEstudiante` y `HorarioDocente`, cada uno con sus hooks: el otro rol daría `403`). Comparten `HorarioSemanal`, `CabeceraSemana` («Semana» / «Lista» y «Semana del … de 2026»), `PanelClase` y `HojaClase` (el contenido va por `children`) y `utils/semana.ts` (`semanaDe`, `enCurso`). **Docente:** `ProgramacionDocente` recibe `secciones` (con `bloques`, `grupo` y `enlace_clase`) de `useInicioDocente`, `alumnos` (`{[id]: n}`, de `useSecciones`; si falla, «—»), `fecha`, `hora` y `rutas`; arma la grilla (celda «ISEE504 · 02S»), la lista `ListaClasesDocente` (Curso, Sección, Grupo, Horario, Aula, Alumnos; solo escritorio) y `DetalleClaseDocente` (grupo, «Alumnos de la sección», «Clase virtual» y tres accesos: «Tomar asistencia», «Registro de Notas» y «Material de clase» con `?seccion=<id>`). `rutaDe` (`catalogo.ts`) lee la `ruta` de `dasis`, `dnotas` y `dmat`. Sin Imprimir ni Excel. **Estudiante:** la semana actual (`HorarioSemanal`, con «Ahora» y «Terminada») o, solo en escritorio, la lista (`ListaClases`), y el detalle de la clase (`DetalleClase`: panel a la derecha desde `xl`, 1280 px; por debajo, `<dialog>` desde abajo; los dos enlazan a `/material?curso=` con «Ver sílabo y material»). `ProgramacionHoraria` recibe `cursos`, `fecha` y `hora` por props: `app/routes/_auth/horario.tsx` toma los cursos del periodo en curso de `useCursos` y la fecha y la hora del servidor de `useInicio`. «Imprimir» (`window.print()`) saca una hoja con el periodo, el alumno y la lista (`print:hidden` / `print:block`; la barra SGA también se oculta). «Exportar a Excel» (`useExcelHorario`, `GET /api/v1/estudiante/horario/excel`) pide el `blob` y lo baja como `Horario_{periodo}.xlsx`. Imprimir y Excel no salen en el celular | `matricula` |
| `matricula` (existe) | cursos matriculables, sección y grupo elegidos con autoguardado del borrador, panel «Validación» (lo calcula el back en cada `GET` y `PUT`; con la deuda pendiente trae «Ver deudas y pagos» y «Verificar pago», que solo vuelve a leer la matrícula (`hooks/use-verificar-pago.ts` sobre `useReleerMatricula`) y dice el resultado en una región `role="status"`), horario resultante y «Matricular» (`GET`, `PUT` y `POST /api/v1/matricula/completar`); ya matriculado, la pantalla es de solo lectura; con `habilita_desde` (matrícula congelada: el back devuelve la del periodo en curso hasta cerrar sus actas) `components/aviso-congelada.tsx` pone un aviso sobre la cabecera, y el resto sale como una matrícula completada | `matricula` |
| `deudas-pagos` (existe) | ventana `/deudas?pago=` (3.5, 3.6 y 10.1): «Deudas y pagos» con datos del back (`useDeuda`, `GET /api/v1/estudiante/deuda`, `fetchClient`, clave `['deuda', userId]`, código en `error.cause`; montos en céntimos, `periodo` nulo como «—»). `utils/resumen.ts` calcula las 3 cifras («Pagado en {año}» es el año del último pago). «Ver código de pago» abre `OrdenPago` (`<dialog>` nativo, sin ruta propia): monto, vencimiento (en rojo si venció o faltan 7 días o menos), código, «Copiar código» y «Pagar», que pide la URL (`usePagar`, `useMutation` con `fetchClient`: `POST …/deudas/{id}/pagar` sin cuerpo; un error lleva el `detail` de mensaje y el código HTTP en `cause`) y va a Stripe con `window.location.assign`; si falla, muestra el `detail`, y con un 409 relee `['deuda', userId]`. Un `useRef` evita los clics del mismo instante y el fondo oscuro solo cierra el diálogo si el pulsar también empezó en él. Al volver de Stripe, la ruta valida `?pago=ok|cancelado` y lo pasa a `DeudasPagos`: el parámetro solo elige el mensaje, la verdad es `deuda_pendiente`: con `confirmado` es el `Globo` «Pago realizado con éxito» (`components/globo.tsx`: fijo arriba, se cierra a los 8 s o con su botón, pausa con mouse o foco; monta su `role="status"` vacío y rellena el aviso en el efecto siguiente para que los lectores lo anuncien); «Confirmando…», «Todavía no vemos…» y «No se completó el pago.» siguen en el `<p role="status">`. Con `ok`, `useDeuda({ sondear })` relee cada 2 s hasta que no quede deuda, 30 s como máximo, y al confirmarse invalida `['matricula', userId]`. `DeudasPagos` pinta además cargando, error con «Reintentar» y las dos tablas; escritorio con `Tabla` y celular con tarjetas y lista. La banda («Volver a Matrícula») y la barra de título las pone `app/routes/_auth/deudas.tsx`, que solo monta la pantalla para el estudiante. Referencias del lienzo: `muestras/lienzo/deudas-pagos.html` y `orden-pago.html` (sin las pestañas «Ventanilla / Banca», sus pasos ni el código de barras; con «Pagar», que el lienzo no dibuja). `matricula` no la importa: se enlazan por la URL `/deudas` | `matricula` |
| `material-clase` (existe) | sílabo y material en 16 semanas y 4 unidades, para el docente (`/material-clase`, edita) y el estudiante (`/material`, solo lee). Docente: `useMaterialDocente` (`GET /api/v1/docente/material`, una sola lectura) y cinco mutaciones en `api/use-cambiar-material.ts`, que al terminar la vuelven a pedir. `MaterialSemanas` (compartido, en `components/material/`; cabecera y unidades plegables; todo estado local) es de solo lectura sin la prop `edicion`; con ella (`useEdicion()`, que cumple el tipo `Edicion` de `components/material/edicion.ts`) aparecen «Agregar material» (archivo, enlace o grabación), el formulario del sílabo y editar o quitar (con `<dialog>` de confirmación). En la feature quedan `SelectorSeccion`, `api/` y `testing/`; las pruebas de componente de `MaterialSemanas` y sus piezas siguen en `features/material-clase/components/` porque montan los hooks, MSW y datos de la feature, y lo compartido no puede importar de ella. La ruta `app/routes/_auth/material-clase.tsx` abre en la sección de `?seccion=` (con `validateSearch`; sin ella o ajena, la primera) y el `SelectorSeccion` la cambia con `useState`, sin tocar la URL. El `detail` del servidor va al campo que falló (`409` al título, `422` al archivo o a la dirección) y lo demás a un `Aviso`. Estudiante (4.3): `useMaterialEstudiante` (`GET /api/v1/estudiante/material`); `app/routes/_auth/material.tsx` pinta `SelectorSeccion` (si las secciones traen `docente`, el grupo es «Curso» y cada una lo muestra) y `MaterialSemanas` sin `edicion` («Descargar sílabo» o «Sin sílabo publicado»; el sílabo no sale entre las semanas). El curso abierto va en la URL (`/material?curso=ISEE504`, con `validateSearch` y `replace`); sin él o desconocido, el primero. Se llega desde el menú, «Mis Cursos» y el detalle de una clase del horario | `evaluacion`, `programacion` |
| `registro-notas` (existe) | `/notas` del docente, «Registro de Notas» (6.1 y 6.2). `RegistroNotas` pinta la banda (estado y «Exportar a Excel»), los datos de la sección, las pestañas «Notas por alumno» y «Fórmula de calificación» (las dos montadas: cambiar de pestaña no pierde el borrador) y, en la ruta, el `SelectorSeccion` de `secciones-alumnos`. `NotasPorAlumno`: tabla con una columna por evaluación, solo las `editable` llevan campo (el backend decide cuáles), mensaje de estado y «Guardar notas», que envía solo las celdas cambiadas (hasta 2 decimales, coma o punto; vacío borra); el `PROM FINAL` provisional se calcula en `utils/promedio.ts` mientras se edita (la regla del backend con enteros en centésimas; se marca «Provisional» y solo cuenta en filas con cambios válidos); el del servidor manda al guardar y en todo lo demás. Hooks con `fetchClient`: `useNotas(id)`, `useGuardarNotas(id)` (si el `PUT` se rechaza, el error es su `detail`, se relee y el borrador se conserva) y `useExcelNotas(id)` (descarga como `blob`, nombre `Notas_{curso}_{sección}.xlsx`), en `GET` y `PUT /api/v1/secciones/{id}/notas` y `GET …/notas/excel`. La 6.1 aporta `FormulaCalificacion` (tabla de pesos, «Guardar fórmula», `utils/formula.ts`, `useFormula` y `useGuardarFormula`). La ruta `app/routes/_auth/notas.tsx` elige la sección con `useSecciones`, abre en la de `?seccion=` (con `validateSearch`; sin ella o ajena, la primera; el selector la cambia con `useState`, sin tocar la URL) y monta `RegistroNotas` con `key` por sección. Referencias del lienzo: `muestras/lienzo/{formula-calificacion,notas-por-alumno}.html`. **Publicar (6.3):** `usePublicarUnidad(id)` (`POST /api/v1/secciones/{id}/unidades/{n}/publicar`; relee la fórmula y, si lo rechazan, el error es el `detail`) y `ConfirmarPublicacion` (diálogo modal). `RegistroNotas` decide si «Publicar Unidad N» se puede (unidad vigente `editable`, con alumnos y sin cambios sin guardar; las notas que falten no lo impiden: quedan en blanco y cuentan 0, y el diálogo lo avisa con `notas_faltantes` de la unidad), explica por qué no en un texto ligado con `aria-describedby`, y el servidor valida; al pulsarlo vuelve a la pestaña «Notas por alumno» (el botón de la banda se ve desde las dos) y tras publicar el foco pasa al aviso; el chip usa `acta_cerrada` | `evaluacion` |
| `merito` (existe) | `/merito` del estudiante, «Orden de Mérito» (9.2): `useMerito` (`GET /api/v1/estudiante/merito`, con `fetchClient` y el código HTTP en `error.cause`) trae todos los periodos empezados y el promedio acumulado de una vez. `OrdenMerito` pinta `SelectorPeriodo` (año con flechas y los periodos de ese año como botones `aria-pressed`: «Ciclo 04 · Promedio 14.40» en el podio, «Ciclo 03 · Puesto 19 de 44» fuera de él, «Ciclo 05 · En curso»; medalla solo en escritorio) y `PanelMerito` (podio: tarjeta de resumen «Reconocimiento · {periodo}» con puesto, total, promedio y ciclo; sin podio, en curso o sin periodos, el estado vacío «No se encontró información»). El front no calcula puestos ni promedios: los muestra como llegan, y el podio es `puesto ≤ 3` (`utils/formato.ts`). El periodo elegido vive en `useState` de `app/routes/_auth/merito.tsx` (abre en el más reciente con puesto publicado; si no hay, el primero) y no va en la URL. `OrdenMerito` recibe `acciones?: (periodo) => ReactNode`, que llama una vez y solo en el podio: es el lugar de los botones de la 9.3 (cabecera del panel en escritorio y bajo el panel en celular, el mismo nodo en los dos sitios); la ruta le pasa `AccionesReconocimiento` de `constancias` (con `key` por periodo, para que el estado no pase de uno a otro). Referencia del lienzo: `muestras/lienzo/orden-merito.html` | `evaluacion` |
| `registro-asistencia` (existe) | `/asistencia` del docente, «Registro de Asistencia» (7.1). `useSesiones(seccion)`, `useSesion(seccion, horario, semana)` y `useGuardarSesion(seccion)` (`api/use-asistencia.ts`, con `fetchClient`; el `PUT` manda una marca por alumno, su respuesta reemplaza la caché del detalle y la lista de sesiones se vuelve a pedir; si se rechaza, el error es su `detail`) sobre `GET /api/v1/secciones/{id}/sesiones` y `GET`/`PUT …/sesiones/{horario_id}/{semana}`. `RegistroAsistencia` pinta la banda, los datos, el `SelectorSeccion` (lo pasa la ruta), `PanelSesiones` (anterior, siguiente, la de ahora o la pendiente y, en escritorio, la rejilla de 16 semanas), el mensaje de estado y `ListaAsistencia` (tabla en escritorio, tarjetas y botón al pie en el celular; radios nativos A/T/F/J). Abre en la sesión de ahora; si no, en la primera pendiente, la última registrada o la primera (`utils/sesiones.ts`). Estados: programada bloqueada, pendiente editable, registrada de solo lectura con «Modificar asistencia». El borrador es por sesión y vive mientras no se cambie de sección ni de página. El front no aplica reglas: `estado`, `faltas`, `programadas` e `inhabilitado` son del servidor (cambian al guardar). La ruta `app/routes/_auth/asistencia.tsx` elige la sección como `notas.tsx` (`?seccion=`). Referencia del lienzo: `muestras/lienzo/asistencia-docente.html` | `asistencia` |
| `notas` | propuesta inicial; la consulta de notas del estudiante la cubre `calificaciones` (abajo) y el registro del docente, `registro-notas` | `evaluacion` |
| `asistencia` (existe) | `/asistencia` del estudiante, «Registro de Asistencia» (8.2; el registro del docente es `registro-asistencia`): `useAsistenciaEstudiante` (`GET /api/v1/estudiante/asistencia`, con `fetchClient`, clave con `userId` y el código HTTP en `error.cause`) trae el periodo en curso de una vez. `AsistenciaEstudiante` pinta la banda (con «Imprimir»: `window.print()` y una hoja `hidden print:block` con periodo, alumno y la tabla de totales con «Inhabilitado» escrito; el resto es `print:hidden`), el bloque fijo de inhabilitación (sobre todo, no se cierra; nombra cada curso con `inhabilitado`), `PestanasRegistro` (celular, con cursos), `ResumenAsistencia` («Mis secciones · semana N de 16»: `Tabla` con Curso, Sección, Sesiones = `programadas`, Asistió, Tardanza, Falta, Justificada y el % del servidor; la fila elegida lleva `aria-current` (prop `destacada`) y es clicable entera (`clicable` + `botonDeFila`); el botón del curso lleva el chip «Inhabilitado»; en el celular, una tarjeta por curso con faltas, línea A · T · F · J y su cuadrícula) y, en escritorio, `DetalleSemanas` («Asistencia por semana · curso» con enlace a `/material?curso=`). `RejillaSemanas` (`components/rejilla-semanas.tsx`) dibuja una fila por bloque («(T) Jue 08:00 a 09:40 · Grupo 02P») y una celda por semana con letra A/T/F/J, «·» sin marca o «Ahora» con borde dorado, cada una `role="img"` con `aria-label` («Semana 5, Jue 1 oct: falta»); la ventana es de 8 semanas (escritorio) o 6 (celular), abre con la semana actual de última y `‹ ›` (`aria-disabled` en los extremos) la mueven (`utils/semanas.ts`). El curso elegido vive en la URL (`?curso=`). El front no calcula reglas: porcentaje, `inhabilitado`, `programadas`, semana actual y «ahora» llegan del servidor. Referencia: `muestras/lienzo/asistencia-estudiante.html` | `asistencia` |
| `constancias` (existe) | «Imprimir constancia» (`components/imprimir-constancia.tsx`, recibe el resultado de `useConstancia` por la prop `constancia` y exporta `AvisoConstancia`, que quien lo usa pone en su única región `Avisos`; `GET /api/v1/matricula/{periodo}/constancia`, de cualquier periodo con matrícula completada): token de Clerk → `useConstancia` pide el PDF como `blob` → URL `blob:` → `VisorPDF`, y al cerrarlo se revoca la URL; el nombre del archivo lo arma el front (`Constancia_Matricula_{periodo}_{numero}.pdf`). Lo pintan dos rutas que lo importan: `/` (por la prop `imprimir`) y `/matricula` (dentro de la franja marino, con la matrícula completada: en la banda de escritorio y en el `pie` de `BarraTitulo` del celular). Página pública `/verificar/{código}` (3.4; la abre el QR del PDF, sin sesión): `VerificacionDocumento` (`components/verificacion-documento.tsx`) recibe el `codigo` y pinta cargando, válido (titular, fecha en hora de Lima, código), no válido (`404`) o error con «Reintentar»; `useVerificacion` (`api/use-verificacion.ts`, `GET /api/v1/verificar/{codigo}` con `fetchClient`, el código HTTP en `error.cause`); la importa `app/routes/verificar.$codigo.tsx`. Pone `<title>` y `<meta name="robots" content="noindex">`. Reconocimiento al mérito (9.3): `AccionesReconocimiento` (`components/acciones-reconocimiento.tsx`, prop `periodo`) pinta «Imprimir» (abre `VisorPDF`; solo escritorio, `max-lg:hidden`) y «Descargar PDF» (acento; en celular de ancho completo y 48 px); no lleva `id` porque `OrdenMerito` pinta su nodo dos veces; trae su propia región `Avisos` (error: «No se pudo descargar el reconocimiento. Inténtalo de nuevo.») y un `role="status"` «Descarga iniciada: {nombre}». `useReconocimiento` (`api/use-reconocimiento.ts`, mutación `{periodo}` → `{url, nombre}`, `GET /api/v1/estudiante/merito/{periodo}/reconocimiento` como `blob`; nombre `Reconocimiento_{periodo}.pdf`); `usePedirPdf` (`api/use-pedir-pdf.ts`, lo usan este y `ImprimirConstancia`) lanza la mutación y revoca la URL `blob:` si el componente se desmontó con la petición en vuelo; la descarga crea un `<a download>` temporal y revoca la URL. Solo el podio tiene PDF: fuera de él el servidor responde `404`. Referencia del lienzo: `muestras/lienzo/reconocimiento.html` | `constancias`, `matricula` |
| `calificaciones` (existe) | `/calificaciones?periodo=&curso=` del estudiante, «Registro de Calificaciones» (8.1; `/notas` es del docente): `useCalificaciones` (`GET /api/v1/estudiante/calificaciones`, con `fetchClient` y el código HTTP en `error.cause`; caché por `userId`) trae todos los periodos de una vez, ya filtrados por el back: la nota de una unidad no publicada llega `null` y el promedio solo con las 4 unidades resueltas; el front no calcula ni la nota ni el promedio ni los pesos. La ruta (`app/routes/_auth/calificaciones.tsx`) elige periodo (en curso o el primero) y curso (el primero) de la URL, uno desconocido cae al primero, y cambiar uno hace `navigate` con `replace`. `Calificaciones` pinta banda («Imprimir» con `window.print()`), `PestanasRegistro` (celular), un `<select>` de periodo (chip «Periodo pasado» y «Volver al periodo actual»), la `Tabla` de cursos con U1 a U4 y PROM FINAL (la fila elegida lleva `aria-current`, por la prop `destacada` de `Tabla`, y es clicable entera: `clicable` + `botonDeFila` estiran el botón del curso sobre la fila) o tarjetas en el celular, y `DetalleCurso` (solo escritorio: tarjetas, fórmula armada con `evaluaciones` y «Estructura» con el chip Publicada / Pendiente / Sin publicar de cada unidad). Cada nota sale de `utils/formato.ts` (`celdaUnidad`, `celdaPromedio`): «—» con texto para lectores si falta y «desaprobatoria» bajo 11 (`claseNota`). Al imprimir se ocultan barra, banda, selector y pestañas y se usa el diseño de escritorio. `PestanasRegistro` (`components/`) recibe las rutas de «Calificaciones» y «Asistencia» (de `rutaDe`) y deja atenuada, sin enlace, la que no tenga. Referencia del lienzo: `muestras/lienzo/calificaciones.html` | `evaluacion` |

Existen `salud`, `auth`, `barra-sga`, `matricula`, `espacio-estudiante`, `espacio-docente`, `constancias`, `deudas-pagos`, `mis-cursos`, `horarios`, `material-clase`, `secciones-alumnos`, `registro-notas`, `merito`, `registro-asistencia`, `asistencia`, `calificaciones` y `plan-academico`; el resto es la propuesta inicial y puede cambiar. Anuncios y notificaciones no tendrán módulo
del backend: su contenido es fijo, de ejemplo (decisión en el SYSTEM-DESIGN).
Las ventanas de cada rol (menú, pestañas, alertas y ayuda) salen de `barra-sga/utils/catalogo.ts`: cada
pantalla nueva solo añade su `ruta`; sin ella, la ventana se ve atenuada y sin enlace.

## Dónde va cada pieza

| Pieza | Dónde |
|---|---|
| TanStack Router | rutas en `app/routes`; el plugin de Vite lee `routesDirectory` y escribe `routeTree.gen.ts`. Cada archivo de ruta arma la página con componentes de las features |
| TanStack Query | `QueryClient` en `app/provider.tsx` |
| Cliente de la API | `lib/api/client.ts`; cada feature expone sus hooks en su `api/` con `$api.useQuery`. Si la pantalla necesita el código HTTP (un 404 que no es error), `fetchClient` con el código en `error.cause`, como `useYo` y `useMatricula` |
| Subida de archivos | multipart con el `bodySerializer` por petición de `openapi-fetch`, que arma el `FormData`; sin `Content-Type` a mano (lo pone el navegador con su `boundary`). En las pruebas no pasa por MSW (jsdom y el `fetch` de Node no se entienden con `FormData`): `simularSubida` (`features/material-clase/testing/subida.ts`) espía `fetchClient.POST` |
| shadcn/ui + Tailwind | componentes en `components/ui`; el tema, en `src/index.css` |
| Componentes compartidos | `components/`, un archivo kebab-case por componente; reciben datos y callbacks por props y no llaman a la API (cada pantalla conecta su hook). Un grupo de piezas que solo se usan entre sí y tienen una sola entrada va en una subcarpeta (`components/material/`, `components/ui/`). Cada componente tiene su muestra en `muestras/` (SETUP §7); en una subcarpeta, la de su entrada. La tira marino de cada ventana es solo `banda-ventana.tsx` (`BandaVentana`, `BarraTitulo`, `BotonBanda`, `EnlaceBanda`, `TextoBanda`; ver DESIGN-SYSTEM «Banda de ventana»): las pantallas no escriben clases en ella y `banda-ventana.guardia.test.ts` falla si alguien las repone |
| TanStack Table | la tabla base en `components/tabla.tsx`; las de una sola feature, en su `components` |
| Horario semanal | `components/horario-semanal.tsx`: grilla propia con utilidades de Tailwind, sin FullCalendar; sin `lunes` ni `alElegir` es una plantilla sin fechas ni botones (el «Horario resultante» de la matrícula) |
| React Hook Form + Zod | esquemas y formularios en la feature que los usa; los comunes, en `lib` o `utils` |
| Zustand | solo estado del cliente; compartido en `stores`, de una feature en su `stores`. Lo del servidor se queda en Query |
| Vitest + MSW | pruebas junto al código; `testing/` guarda el arranque de MSW y el servidor |
| Playwright | `e2e/` en la raíz del repo |

Hoy están instalados: React, Router, Query, `openapi-fetch`, `openapi-react-query`, Clerk (`@clerk/react`),
Tailwind, shadcn, TanStack Table, Zod, Vitest, Testing Library y MSW. El resto de la lista del [SETUP §3](SETUP.md) se instala cuando una feature lo pide.

## Cómo se hace cumplir

`biome.json` aplica `noRestrictedImports` por carpeta con `overrides`, con patrones `**`
(`@/features/**`, `@/app/**`):

- En `components`, `hooks`, `lib`, `types`, `utils`, `config` y `stores`: prohíbe importar de features y de app.
- En `features`: prohíbe importar de otras features y de app.

La regla lee el texto del import: un relativo que sale de la feature (`../../otra-feature`) no se detecta y queda
para la revisión.

## Decisiones y por qué

| Decisión | Motivo |
|---|---|
| SPA con React + Vite; sin Next.js ni TanStack Start | Todo está tras un inicio de sesión: no hace falta SEO ni render en servidor. Con ~100 usuarios la carga la fija la API. Se sirve como estáticos, sin Node intermedio. Se reconsidera si hay una parte pública que deba salir en buscadores |
| TanStack Router, por archivos | rutas tipadas y contexto para proteger rutas con `beforeLoad` |
| TanStack Query + `openapi-react-query` | caché, reintentos y estados de carga; hooks tipados por el esquema |
| `openapi-typescript` + `openapi-fetch` | tipos y cliente salen del OpenAPI de FastAPI: un solo contrato |
| shadcn/ui + Tailwind v4 | componentes copiados al repo, sin dependencia de una librería de UI; tokens en CSS |
| TanStack Table, React Hook Form + Zod, `date-fns`, `lucide-react` | tablas, formularios con validación rápida, fechas e iconos. Zod repite reglas de Pydantic: el backend valida siempre |
| Horario con grilla propia, sin FullCalendar | FullCalendar solo recorta el inicio y el fin del día: el receso saldría como hueco y el lienzo pide «sin recesos»; además sumaría tres paquetes y un tema CSS. Las 8 franjas del seed van en `grid-rows-8` y `row-span-*`, con clases escritas completas para que Tailwind las genere |
| Zustand | estado global del cliente, sin más ceremonia que un hook |
| Biome, sin plugins de ESLint | un solo programa para lint y formato. Biome no ejecuta plugins de ESLint y no hay equivalente del de TanStack Query; si se echa de menos, una regla GritQL o ESLint solo con ese plugin |
| Sin i18n | la interfaz es solo en español |
| PDF y QR en el backend | el front no lleva librerías de PDF ni QR: muestra el botón de descarga o la vista previa. Para exportar sin valor oficial se usa la impresión del navegador |
| pnpm y Node 24 | gestor del proyecto y LTS vigente |
| Imagen Docker en dos etapas: `ghcr.io/pnpm/pnpm:12` + Node 24 compila, `nginx:stable-alpine` sirve | la imagen final no lleva Node (se sirve como estáticos); pnpm desaconseja Corepack y da este ejemplo. Las `VITE_*` entran como `ARG` porque Vite las incrusta al construir: cambiarlas pide reconstruir. `nginx.conf` reemplaza `default.conf` con `try_files $uri $uri/ /index.html`: las rutas solo existen en el navegador y, sin el fallback, recargar `/salud` daría 404 |
| En línea, Vercel (`sga-intranet`) contra la API en Render; la imagen Docker sigue siendo opcional | gratis y sirve los estáticos sin configurar servidor. `vercel.json` reescribe todo a `/index.html` (los archivos que existen se sirven antes) |
| Vercel despliega solo `main`, sin previews | `CORS_ORIGINS` y `CLERK_AUTHORIZED_PARTIES` del backend son listas exactas y cada preview tiene otra URL |
| Node 24.x y pnpm fijados en el panel de Vercel | Node en Settings y `ENABLE_EXPERIMENTAL_COREPACK=1` para el pnpm de `packageManager`; sin cambiar `package.json` |
| TypeScript fijado en `~5.9` | `openapi-typescript` no funciona con TypeScript 7 |
| `routeTree.gen.ts` y `schema.d.ts` versionados | el CI no tiene backend para generar los tipos; TanStack recomienda versionar el árbol de rutas. Biome los ignora |
| MSW se enciende al cargar `testing/setup.ts` | `openapi-fetch` guarda `globalThis.fetch` al crear el cliente; MSW debe parchearlo antes |

## Clerk con TanStack Router

- `ClerkProvider` (`app/provider.tsx`) envuelve a `QueryClientProvider`, con `publishableKey` de `env`,
  `afterSignOutUrl="/ingresar"`. No recibe `routerPush` ni `routerReplace`: al entrar (`finalize` +
  `window.location.assign`) y al salir se recarga la página, y así la caché de Query no guarda nada de la persona
  anterior (cuesta un parpadeo).
- El formulario de `/ingresar` es propio, sobre `useSignIn()`; no se usan los componentes visuales de Clerk. Se entra con
  Google, o con código y contraseña (el código es el *username* de Clerk). Reglas que se mantienen al tocarlo:
  - La pantalla sale del estado: `session.currentTask` (aviso y cerrar sesión), `needs_client_trust` o
    `needs_second_factor` (código al correo; sin ese factor, aviso y volver), `needs_new_password`; lo demás, el
    formulario. Así sobrevive a una recarga y ninguna deja sin salida.
  - Ningún mensaje revela qué cuentas existen: cuenta inexistente, sin contraseña o contraseña mala dan la misma frase;
    al recuperar, una cuenta inexistente pasa al paso del código, que siempre falla. Nunca se muestra el texto de Clerk.
  - Un intento a medias (`signIn.id` sin estado `needs_*`) se descarta con `signIn.reset()`: con él, `sso` no salta a
    Google.
  - Nada de contraseñas ni códigos en logs, URL o almacenamiento; la URL solo lleva `?google=sin-acceso|error`.
- `app/app.tsx` registra al importar el `getToken` suelto de `@clerk/react` (espera a que Clerk cargue y da `null` sin
  sesión) en `lib/api`; muestra «Cargando…» (`role="status"`) hasta que `isLoaded` de `useAuth()` es verdadero y luego
  pinta `<RouterProvider context={{ auth: { isSignedIn } }} />`. El router se crea una vez con
  `auth: undefined!` y el contexto se tipa con `createRootRouteWithContext` (`routes/__root.tsx`).
- Rutas: `/ingresar` (pública) pinta `FormularioIngreso` dentro de `PortadaIngreso`, sin registro; con sesión, su
  `beforeLoad` lleva a `/`. `/ingresar/vuelta` (`ingresar_.vuelta.tsx`, sin `beforeLoad`) es la vuelta de Google:
  `HandleSSOCallback`, «Cargando…» y «Volver a ingresar» siempre visible. Las privadas cuelgan de `routes/_auth.tsx` (ruta de diseño sin
  segmento), cuyo `beforeLoad` lanza `redirect({ to: '/ingresar' })` sin sesión. `/salud` sigue pública, y `/verificar/$codigo` también: va fuera de `_auth` y sin `beforeLoad`, así que la ve cualquiera, con o sin sesión (a diferencia de `/ingresar`, no redirige a quien ya entró) y sin `BarraSGA`. Como `app.tsx` espera a Clerk, quien escanea ve «Cargando…» hasta que `isLoaded`, aunque no necesite sesión.
- Token: `lib/api/client.ts` expone `registrarToken()`; un middleware `onRequest` de `openapi-fetch` pone
  `Authorization: Bearer <token>` cuando hay token. `$api` y `fetchClient` lo mandan en todas las llamadas.
- `_auth` pinta `PuertaAcceso` (`features/auth`), que pide `GET /api/v1/yo` con `useYo` (`fetchClient`, clave
  `['yo', userId]`, sin reintentos, el código HTTP en `error.cause`): 200 pinta la página; 403 «No pudimos darte acceso al SGA con esta cuenta. …» (el mismo `403` sale por sin rol, rol distinto, correo no verificado o ajeno al dominio, correo ya existente o `sub` ajeno: el texto no culpa a una sola causa); 401 «Tu sesión no es
  válida.» (con sesión de Clerk viva es un error de configuración, por eso no se cierra la sesión sola); otro error,
  «No se pudo conectar con la API.». Los botones llaman a `useClerk().signOut()` (`CerrarSesion`).
- `_auth` arma la página: `PuertaAcceso` → `BarraSGA` (`<header>`; `persona` de `useYo` y `alCerrarSesion` con
  `useClerk().signOut`) + `<main id="contenido">`. Se juntan en la ruta porque una feature no importa de otra.
  `__root` no pinta `<main>`: `/ingresar`, `/salud`, `/verificar/$codigo` y los avisos de `PuertaAcceso` llevan el suyo.
- `/` según el rol (`routes/_auth/index.tsx`, con `useYo` y `rolDe`): el estudiante ve `EspacioEstudiante`, el docente
  `EspacioDocente` y los demás solo el `h1` `sr-only` «Espacio de trabajo»; cada uno pide solo su endpoint (el otro daría `403`).
  Nombre, rol y «Cerrar sesión» están en la barra.
- `/horario` también según el rol (`routes/_auth/horario.tsx`): el docente ve `HorarioDocente` (`useInicioDocente` + `useSecciones`) y
  el resto, `HorarioEstudiante` (`useCursos` + `useInicio`); `PuertaAcceso` ya cargó `useYo`, así que ningún rol pide el endpoint del otro.
- `/asistencia` igual (`routes/_auth/asistencia.tsx`): el docente ve su registro (`useSecciones`, `?seccion=`) y el resto,
  `AsistenciaEstudiante` (`useAsistenciaEstudiante`, `?curso=`); `validateSearch` acepta los dos parámetros y cada rol pide solo su endpoint.

## Pendiente

- Calificaciones del estudiante (8.1): falta la revisión a mano con el backend, el seed y una sesión real de Clerk (1440 y 390 px,
  solo teclado y lector de pantalla en las notas bajo 11; vista previa de impresión). Se revisó leyendo el código contra
  `muestras/lienzo/calificaciones.html` y con datos de ejemplo en las pruebas. La pestaña «Asistencia» del celular y el enlace
  «Asistencia» del detalle abren `/asistencia` (8.2); el del detalle no lleva `?curso=`. Sin PDF del servidor ni notas por evaluación.

- Portada del docente (5.1): falta verla en un navegador real con Clerk (1440 y 390 px, Tab); se revisó leyendo el código
  contra el lienzo (`muestras/lienzo/espacio-docente.html`). Diferencias conocidas: `Tarjeta`, `Anuncios` y `ClasesDeHoy` se
  comparten con el estudiante y siguen su medida (cabecera con relleno de 32 px, título de 16 px en el celular, anuncio con
  `lg:p-8`), no la del lienzo del docente (22 px, 14 px y 48/68 px); el color del bloque del calendario por estado es propio;
  las secciones salen por nombre de curso, no en el orden del lienzo. «Notas» abre `/notas`,
  «Asistencia», `/asistencia`, y «Material», `/material-clase`, en su primera sección, no en la de la fila: esas rutas ya reciben `?seccion=`, pero la portada no lo pasa. «Tomar asistencia» tampoco abre la sesión de ahora de esa clase: `ClaseDeHoy` no trae el id de sección. Sin la barra lateral
  de recientes ni alumnos, asistencia y conteos de notas por sección; tampoco enlaza a «Secciones y alumnos»
  (`/secciones`, 5.2), que se abre desde el menú.
- Material de clase (7.2): falta probarla con el backend, Cloudinary y una sesión real de Clerk del docente (F8 del spec).

- Fórmula de calificación (6.1): falta la revisión a mano con el backend, el seed y una sesión real de Clerk (F4 del
  spec); se vio en 1440 y 390 px con datos de ejemplo.
- Secciones y alumnos (5.2): falta verla en un navegador real con Clerk y el seed (1440 y 390 px, buscador y solo teclado). En `muestras/lienzo/secciones-alumnos.html` el celular sale del borrador oficial publicado y el escritorio de la copia local del 6 dic. Sin edición de notas ni asistencia (fuera de alcance; RF-27 inhabilita y alerta).

- Sílabo y material del estudiante (4.3): falta la revisión a mano (F6 del spec) con el backend, el seed, Cloudinary y
  sesiones reales de Clerk, a 1440 y 390 px y solo con teclado. Sin material de periodos pasados ni enlaces a
  «Calificaciones» y «Asistencia» (8.1, 8.2).

- Programación Horaria del docente (5.3): falta la revisión a mano con una sesión real de Clerk del Dr. Villanueva y el seed
  (1440, 1024 y 390 px, solo teclado, Esc en la hoja). Se hizo leyendo `muestras/lienzo/horario-docente.html`: el escritorio
  coincide con la copia del 6 dic y con el publicado; el celular del publicado (`HorarioMovil` con `rol="docente"`) pone «N alumnos»
  en la tarjeta y los accesos con «Tomar asistencia» en azul, y no dibuja «Grupo» ni «Clase virtual»; aquí se apartan (ver la
  cabecera de la muestra). La grilla solo dibuja bloques que calzan en las 8 franjas del seed; la lista los muestra todos.
  `/horario` tiene dos páginas: si divergen mucho, partir en dos rutas.

- Registro de Asistencia del estudiante (8.2): falta la revisión a mano con el backend, el seed y una sesión real de Clerk de Alejandra
  (1440 y 390 px, solo teclado, lector de pantalla en las celdas, «Imprimir» en el navegador). Se vio con datos de ejemplo y leyendo
  `muestras/lienzo/asistencia-estudiante.html` (copia local del 6 dic; el artifact oficial no se pudo abrir): las diferencias están en su cabecera.
  Solo el periodo en curso; sin aviso previo al 30 % ni chip de inhabilitado en «Mis Cursos»; en el celular las pestañas llevan a «Calificaciones»; en escritorio, sin enlace hacia ella (pendiente).
- Registro de Asistencia (7.1): falta la revisión a mano con el backend, el seed y una sesión real de Clerk del Dr. Villanueva
  (1440, 1024 y 390 px, solo teclado y lector de pantalla en los radios). Se vio el panel y la lista con datos de ejemplo en esos anchos.
  No avisa al salir de la página con cambios sin guardar.
- Plan Académico (9.1): falta la revisión a mano con el backend, el seed y una sesión real de Clerk (1440, 1024 y 390 px, solo teclado, Esc en la hoja, vista previa de impresión). Se vio con datos de ejemplo en esos anchos.
  Sin «Ver mis notas» del curso en curso (llega con 8.1) y sin enlaces desde otras ventanas. `HojaCurso` repite el `<dialog>` de `HojaClase` (`horarios`): si una tercera pantalla lo pide, subirlo a `components/`.
- Programación Horaria (4.2): la grilla solo dibuja clases que calzan en las 8 franjas del seed; la lista y el Excel
  muestran todas. Falta probarla con una sesión real de Clerk.

- Mis Cursos (4.1): «Asistencia» (8.2) enlaza en el periodo en curso y «Notas» (8.1), en todos. Sin nota final en los
  periodos pasados.

- Ingreso propio: falta la revisión a mano con cuentas reales (entrar, Google con y sin invitación, recuperar la
  contraseña, equipo nuevo, gestor de contraseñas). Los estados de Clerk solo se probaron con `clerk-falso`. La API de
  Clerk sí distingue en la pestaña de red una cuenta inexistente (lo evita «user enumeration protection» del Dashboard).

- Portada del estudiante (2.1): falta verla en un navegador real con Clerk (1440 y 390 px, carrusel con teclado, Tab);
  se revisó el diseño con datos de ejemplo en 1440, 1024 y 390 px. En el celular el orden visual (clases primero) no es
  el del Tab (anuncios primero). Sin barra lateral de recientes, y la deuda
  es una línea (el detalle está en `/deudas`). Anuncios, accesos y trámite son texto fijo y el plazo de «Matrícula 2027A» puede no coincidir con el real.

- Qué va en Zustand (por ejemplo, preferencias de interfaz).
- Error boundaries y esqueletos.
- Criterio de accesibilidad y cómo se comprueba (las reglas base están en DESIGN-SYSTEM).
- Aviso en el CI si `schema.d.ts` se desfasa del backend.
- Esc y vuelta del foco del `<dialog>` de confirmación de «Matricular»: los da el navegador, pero ninguna prueba los
  comprueba (jsdom no los emula). Falta verlos en un navegador real, con una sesión de Clerk y un alumno que pueda
  matricularse (con el seed, Alejandra debe la matrícula 2027A: primero tiene que pagarla en `/deudas`).
- Menores que la revisión de la 3.2 dejó a propósito:
  - `matricular.tsx` usa `max-h-[92%]` y `lg:max-w-[calc(100%-4rem)]`, valores sueltos que `DESIGN-SYSTEM.md`
    desaconseja; se dejaron tal cual.
  - En el diálogo del celular, el orden visual y el del foco son inversos a propósito: el foco abre en la acción segura,
    «Cancelar».
- Guardado automático al cambiar un radio: la guía de buenas prácticas lo desaconseja; se mantiene por decisión del
  director y por el aviso «Guardando… / Cambios guardados».
- Tope de créditos: solo la pantalla impide marcar un curso que pase de 22 y `completar` lo rechaza; el `PUT` del
  back todavía lo permite. Si se quiere que lo rechace, es un cambio de contrato y va por spec (ver `SYSTEM-DESIGN.md`
  del back, «Pendiente»).
- Deudas y pagos (3.5, 3.6 y 10.1): falta la prueba a mano con el backend, las claves de prueba de Stripe, `stripe listen` y
  una sesión real de Clerk de Alejandra (1440 y 390 px; pasos en el SETUP del backend, «Pagos con Stripe»). El seed ya la
  deja con deuda. El «S/ 120.00» de la matrícula y de la alerta «Pago pendiente» sigue fijo (`DERECHO_MATRICULA`,
  `utils/moneda.ts`): coincide con el seed; se cambia si otro concepto llega a bloquear. Con más de una deuda, al volver
  de pagar una el globo «Pago realizado con éxito» no saldría (espera a que no quede ninguna).
