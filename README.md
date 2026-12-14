<div align="center">

<img src="docs/banner.svg" alt="SGA · Intranet académica universitaria" width="100%">

### Matrícula, horarios, notas y asistencia en una sola intranet, para estudiantes y docentes.

[![App publicada](https://img.shields.io/badge/app-sga.leandrorojas.tech-0064ae?style=for-the-badge&logo=vercel&logoColor=white)](https://sga.leandrorojas.tech)
[![API](https://img.shields.io/badge/API-sga--backend-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://github.com/leandro291/sga-backend)

![React](https://img.shields.io/badge/React-19-149eca?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646cff?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-06b6d4?style=flat-square&logo=tailwindcss&logoColor=white)
![Clerk](https://img.shields.io/badge/Auth-Clerk-6c47ff?style=flat-square&logo=clerk&logoColor=white)
![Vitest](https://img.shields.io/badge/Tests-Vitest-6e9f18?style=flat-square&logo=vitest&logoColor=white)
![Biome](https://img.shields.io/badge/Lint-Biome-60a5fa?style=flat-square&logo=biome&logoColor=white)
![Licencia MIT](https://img.shields.io/badge/licencia-MIT-lightgrey?style=flat-square)

[Capturas](#-capturas) · [Funciones](#-funciones) · [Stack](#-stack) · [Cómo correrlo](#-cómo-correrlo) · [Estructura](#-estructura) · [Documentación](#-documentación)

</div>

---

## ✨ Qué es

**SGA** es una intranet universitaria completa, pensada para el día a día de dos personas: el **estudiante**, que
arma su matrícula, paga sus deudas y sigue sus notas, y el **docente**, que dicta sus clases, pasa asistencia y
registra calificaciones.

Todo está en español, funciona en escritorio y en celular, y se conecta a una API propia que aplica las reglas
académicas: prerrequisitos, créditos, cruces de horario, cupos, fórmula de notas, inhabilitación por faltas y orden
de mérito. Es un proyecto académico, con datos ficticios.

<div align="center">

| 2 roles | 16 ventanas | 487 pruebas | 100 % en español |
|:---:|:---:|:---:|:---:|
| estudiante y docente | 10 del estudiante, 6 del docente | automáticas, sin red | de la interfaz a la documentación |

</div>

> **Pruébalo:** la app está publicada en **<https://sga.leandrorojas.tech>**. El ingreso solo admite cuentas habilitadas.

## 📸 Capturas

Todas con datos ficticios.

<div align="center">
<img src="docs/capturas/inicio-estudiante.png" alt="Espacio de trabajo del estudiante: clases de hoy, matrícula y accesos" width="92%">
<br><sub><b>Espacio de trabajo del estudiante</b> · clases de hoy, estado de la matrícula y de la deuda, accesos directos</sub>
</div>

<br>

<table>
  <tr>
    <td width="50%"><img src="docs/capturas/matricula.png" alt="Matrícula: validación y cursos habilitados con sección y grupo"><br><sub><b>Matrícula</b> · validación de requisitos, créditos, cruces y cupos</sub></td>
    <td width="50%"><img src="docs/capturas/calificaciones.png" alt="Registro de calificaciones: notas por unidad y fórmula"><br><sub><b>Calificaciones</b> · nota por unidad, promedio y fórmula</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/capturas/horario.png" alt="Horario semanal con el detalle de una clase"><br><sub><b>Horario</b> · semana o lista, impresión y Excel</sub></td>
    <td width="50%"><img src="docs/capturas/espacio-docente.png" alt="Espacio de trabajo del docente: secciones, clases y calendario"><br><sub><b>Espacio del docente</b> · secciones, clase de ahora y calendario</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/capturas/registro-notas.png" alt="Registro de notas de una sección"><br><sub><b>Registro de notas</b> · fórmula editable y exportación a Excel</sub></td>
    <td width="50%" align="center"><img src="docs/capturas/celular-inicio.png" alt="Espacio de trabajo del estudiante en el celular" width="210"><br><sub><b>En el celular</b> · 390 px</sub></td>
  </tr>
  <tr>
    <td colspan="2" align="center"><img src="docs/capturas/ingreso.jpg" alt="Pantalla de ingreso al Sistema de Gestión Académica" width="62%"><br><sub><b>Ingreso</b> · con Google, o con código y contraseña</sub></td>
  </tr>
</table>

## 🧭 Funciones

**Ingreso** con [Clerk](https://clerk.com): con Google, o con código y contraseña; incluye recuperar la contraseña.
El rol decide el menú.

<details open>
<summary><b>🎓 Estudiante</b> · 10 ventanas</summary>
<br>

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

</details>

<details open>
<summary><b>👩‍🏫 Docente</b> · 6 ventanas</summary>
<br>

| Ventana | Qué permite |
|---|---|
| Espacio de trabajo | clase de ahora, sus secciones y el calendario académico |
| Secciones y alumnos | lista de cada sección con notas, promedio y asistencia |
| Programación Horaria | sus clases de la semana, con acceso al registro de cada una |
| Registro de Notas | editar la fórmula, registrar las notas de la unidad vigente y exportar a Excel |
| Registro de Asistencia | marcar la asistencia de cada sesión |
| Material de clase | subir sílabo y archivos, agregar enlaces, renombrar y quitar |

</details>

**Verificación pública:** `/verificar/<código>` comprueba un documento emitido. Es la página que abre el QR de la
constancia de matrícula.

> Los anuncios, las alertas, los accesos directos y «Mi último trámite» son textos fijos de ejemplo. Las reglas de
> negocio las aplica el backend: ver su [README](https://github.com/leandro291/sga-backend#readme).

## 🧱 Stack

| Área | Tecnologías |
|---|---|
| Interfaz | React 19 · TypeScript · Tailwind CSS v4 · componentes sobre shadcn/ui |
| Rutas y datos | TanStack Router, Query y Table · Zod |
| Conexión con la API | openapi-fetch, con tipos generados desde el OpenAPI del backend |
| Autenticación | Clerk |
| Calidad | Vitest · Testing Library · MSW · Biome (con límites entre capas) |
| Construcción y despliegue | Vite · pnpm · Vercel (y una imagen Docker opcional) |

```mermaid
flowchart LR
    U([Estudiante o docente]) --> F["SGA frontend<br/>React + Vite · Vercel"]
    F -- "inicio de sesión" --> C[Clerk]
    F -- "REST /api/v1 + token" --> A["sga-backend<br/>FastAPI"]
    A --> DB[("PostgreSQL")]
```

## 🚀 Cómo correrlo

Necesitas Node 24, pnpm, el [backend](https://github.com/leandro291/sga-backend#-cómo-correrlo) en
`http://localhost:8000` y una aplicación de Clerk de desarrollo.

```bash
pnpm install
cp .env.example .env    # pon tu VITE_CLERK_PUBLISHABLE_KEY (pk_test_…)
pnpm dev                # http://localhost:5173
```

Requisitos, configuración de Clerk, Docker y despliegue: [docs/SETUP.md](docs/SETUP.md).

<details>
<summary><b>Scripts disponibles</b></summary>
<br>

| Comando | Qué hace |
|---|---|
| `pnpm dev` | servidor de desarrollo |
| `pnpm build` | comprueba tipos y compila a `dist/` |
| `pnpm lint` | Biome: lint, formato y límites entre capas |
| `pnpm typecheck` | TypeScript |
| `pnpm test` | pruebas con Vitest (no necesitan backend ni Clerk) |
| `pnpm gen:api` | regenera los tipos de la API (con el backend encendido) |

</details>

## 🗂️ Estructura

El código se importa en un solo sentido, `shared → features → app`, y Biome lo hace cumplir.

```
src/
├── app/         # rutas (una por ventana), router y proveedores
├── features/    # una carpeta por dominio: matricula, horarios, registro-notas, …
├── components/  # piezas de interfaz compartidas
├── lib/         # cliente de la API y tipos generados
├── utils/       # fechas, notas, moneda y texto
├── config/      # variables de entorno validadas
└── testing/     # servidor MSW de las pruebas
muestras/        # componentes aislados, solo en desarrollo
docs/            # arquitectura, diseño, instalación y capturas
changelog/       # una entrada por PR
```

## 📚 Documentación

| Documento | Para qué |
|---|---|
| [ARCHITECTURE](docs/ARCHITECTURE.md) | capas, rutas, datos y sesión |
| [DESIGN-SYSTEM](docs/DESIGN-SYSTEM.md) | colores, letra, espacios y clases |
| [SETUP](docs/SETUP.md) | instalación, calidad, ramas y despliegue |
| [SYSTEM-DESIGN](https://github.com/leandro291/sga-backend/blob/develop/docs/SYSTEM-DESIGN.md) | requisitos, reglas y flujos (en el backend) |
| [changelog](changelog/) | una entrada por cada cambio |

---

<div align="center">

Hecho por [Leandro Rojas](https://github.com/leandro291) · [Licencia MIT](LICENSE)

</div>
