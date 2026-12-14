# SGA · Intranet académica (frontend)

Interfaz web de una intranet universitaria para estudiantes y docentes: matrícula, horario, notas, asistencia,
plan académico y material de clase. Es un proyecto académico; todo está en español y funciona en escritorio y celular.

**App publicada:** https://sga-frontend-silk.vercel.app (el ingreso solo admite cuentas habilitadas)

**API:** [sga-backend](https://github.com/leandro291/sga-backend)

## Capturas

Todas con datos ficticios.

| Inicio del estudiante | Matrícula |
|---|---|
| ![Espacio de trabajo del estudiante: clases de hoy, matrícula y accesos](docs/capturas/inicio-estudiante.png) | ![Matrícula: validación y cursos habilitados con sección y grupo](docs/capturas/matricula.png) |
| **Registro de calificaciones** | **Horario** |
| ![Registro de calificaciones: notas por unidad y fórmula](docs/capturas/calificaciones.png) | ![Horario semanal con el detalle de una clase](docs/capturas/horario.png) |
| **Espacio del docente** | **Registro de notas** |
| ![Espacio de trabajo del docente: secciones, clases y calendario](docs/capturas/espacio-docente.png) | ![Registro de notas de una sección](docs/capturas/registro-notas.png) |

**En el celular** (390 px):

<img src="docs/capturas/celular-inicio.png" alt="Espacio de trabajo del estudiante en el celular" width="300">

## Funciones

**Ingreso** (Clerk): con Google, o con código y contraseña; incluye recuperar la contraseña. El rol decide el menú.

**Estudiante**

| Ventana | Qué permite |
|---|---|
| Espacio de trabajo | clases de hoy, estado de la matrícula y de la deuda, accesos directos |
| Matrícula | elegir sección y grupo, ver la validación (requisitos, créditos, cruces, cupos, deuda), matricular e imprimir la constancia en PDF con QR |
| Deudas y pagos | pendientes y pagos hechos; pago con Stripe en **modo prueba** |
| Mis Cursos | cursos del periodo actual y de los pasados |
| Programación Horaria | vista de semana o lista, imprimir y exportar a Excel |
| Sílabo y material | sílabo y material por semana de cada curso |
| Registro de Calificaciones | cada nota guardada, la de cada unidad, el promedio y la fórmula |
| Registro de Asistencia | marcas por clase, porcentaje e inhabilitación |
| Plan Académico | avance ciclo por ciclo, equivalencias, otros planes de la carrera e impresión |
| Orden de Mérito | puesto y promedio por periodo; reconocimiento en PDF para el podio |

**Docente**

| Ventana | Qué permite |
|---|---|
| Espacio de trabajo | clase de ahora, sus secciones y el calendario académico |
| Secciones y alumnos | lista de cada sección con notas, promedio y asistencia |
| Programación Horaria | sus clases de la semana, con acceso al registro de cada una |
| Registro de Notas | editar la fórmula, registrar las notas de la unidad vigente y exportar a Excel |
| Registro de Asistencia | marcar la asistencia de cada sesión |
| Material de clase | subir sílabo y archivos, agregar enlaces, renombrar y quitar |

Además, `/verificar/<código>` es una página pública que comprueba un documento emitido (la que abre el QR).

Los anuncios, las alertas, los accesos directos y «Mi último trámite» son textos fijos de ejemplo. Las reglas de
negocio las aplica el backend: ver su [README](https://github.com/leandro291/sga-backend#readme).

## Stack

React 19 · Vite · TypeScript · TanStack Router, Query y Table · Tailwind CSS v4 · Clerk · openapi-fetch (tipos
generados desde el OpenAPI de la API) · Vitest, Testing Library y MSW · Biome · Vercel.

## Cómo correrlo

Necesitas Node 24, pnpm, el [backend](https://github.com/leandro291/sga-backend#cómo-correrlo) en
`http://localhost:8000` y una aplicación de Clerk de desarrollo.

```bash
pnpm install
cp .env.example .env    # pon tu VITE_CLERK_PUBLISHABLE_KEY (pk_test_…)
pnpm dev                # http://localhost:5173
```

Requisitos, configuración de Clerk, Docker y despliegue: [docs/SETUP.md](docs/SETUP.md).

## Scripts

| Comando | Qué hace |
|---|---|
| `pnpm dev` | servidor de desarrollo |
| `pnpm build` | comprueba tipos y compila a `dist/` |
| `pnpm lint` | Biome: lint, formato y límites entre capas |
| `pnpm typecheck` | TypeScript |
| `pnpm test` | pruebas con Vitest (no necesitan backend ni Clerk) |
| `pnpm gen:api` | regenera los tipos de la API (con el backend encendido) |

## Estructura

El código se importa en un solo sentido, `shared → features → app`.

```
src/
├── app/         # rutas (una por ventana), router y proveedores
├── features/    # una carpeta por dominio: matricula, horarios, registro-notas, …
├── components/  # piezas de interfaz compartidas
├── lib/         # cliente de la API y tipos generados
├── utils/       # fechas, notas, moneda y texto
├── config/      # variables de entorno validadas
└── testing/     # servidor MSW de las pruebas
muestras/        # cada componente aislado, solo en desarrollo
docs/            # arquitectura, diseño, instalación y capturas
changelog/       # una entrada por PR
```

## Documentación

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): capas, rutas, datos y sesión.
- [docs/DESIGN-SYSTEM.md](docs/DESIGN-SYSTEM.md): colores, letra, espacios y clases.
- [docs/SETUP.md](docs/SETUP.md): instalación, calidad, ramas y despliegue.
- [SYSTEM-DESIGN](https://github.com/leandro291/sga-backend/blob/develop/docs/SYSTEM-DESIGN.md): requisitos, reglas y flujos (en el backend).
