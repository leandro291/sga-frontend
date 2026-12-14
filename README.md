<div align="center">

<img src="docs/banner.svg" alt="SGA · Intranet académica universitaria" width="100%">

### Matrícula, horarios, notas y asistencia en una sola intranet, para estudiantes y docentes.

[![Abrir la app](https://img.shields.io/badge/ABRIR_LA_APP-sga.leandrorojas.tech-0064ae?style=for-the-badge&logo=vercel&logoColor=white)](https://sga.leandrorojas.tech)
[![API](https://img.shields.io/badge/API-sga--backend-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://github.com/leandro291/sga-backend)

![React](https://img.shields.io/badge/React-19-149eca?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646cff?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-06b6d4?style=flat-square&logo=tailwindcss&logoColor=white)
![TanStack](https://img.shields.io/badge/TanStack-Router_Query_Table-ff4154?style=flat-square)
![Clerk](https://img.shields.io/badge/Auth-Clerk-6c47ff?style=flat-square&logo=clerk&logoColor=white)
![Vitest](https://img.shields.io/badge/Tests-Vitest-6e9f18?style=flat-square&logo=vitest&logoColor=white)
![Biome](https://img.shields.io/badge/Lint-Biome-60a5fa?style=flat-square&logo=biome&logoColor=white)
![Licencia MIT](https://img.shields.io/badge/licencia-MIT-lightgrey?style=flat-square)

[Por qué](#-por-qué-sga) · [Qué hace](#-qué-hace) · [Capturas](#-capturas) · [Arquitectura](#-arquitectura) · [Funciones](#-funciones) · [Stack](#-stack) · [Cómo correrlo](#-cómo-correrlo) · [Documentación](#-documentación)

<br>

<img src="docs/capturas/marco/inicio-estudiante.png" alt="Espacio de trabajo del estudiante: clases de hoy, matrícula y accesos" width="94%">

</div>

<br>

## ✨ Qué es

**SGA** es una intranet universitaria completa, pensada para el día a día de dos personas: el **estudiante**, que
arma su matrícula, paga sus deudas y sigue sus notas, y el **docente**, que dicta sus clases, pasa asistencia y
registra calificaciones.

Está en español, funciona en escritorio y en celular, y se conecta a una [API propia](https://github.com/leandro291/sga-backend)
que aplica las reglas académicas: prerrequisitos, créditos, cruces de horario, cupos, fórmula de notas,
inhabilitación por faltas y orden de mérito. Es un proyecto académico, con datos ficticios.

<div align="center">

| 2 roles | 16 ventanas | 487 pruebas | 2 formatos de salida |
|:---:|:---:|:---:|:---:|
| estudiante y docente | 10 del estudiante, 6 del docente | automáticas, sin red | PDF con QR y Excel |

</div>

## 💡 Por qué SGA

<table>
  <tr>
    <td width="33%" valign="top">
      <h4>🎓 Si estudias</h4>
      Armas tu matrícula sin equivocarte: el sistema te avisa de prerrequisitos, cruces y cupos <i>antes</i> de confirmar. Ves tus notas apenas el docente las guarda, tu asistencia al día y tu puesto en el orden de mérito.
    </td>
    <td width="33%" valign="top">
      <h4>👩‍🏫 Si enseñas</h4>
      Abres tu día y ves tus clases de hoy. Pasas asistencia por sesión, registras notas por unidad con el cálculo hecho y descargas las notas en <b>Excel</b>. Sin planillas sueltas ni cuentas a mano.
    </td>
    <td width="33%" valign="top">
      <h4>🧑‍💻 Si revisas el código</h4>
      React 19 y TypeScript, capas con límites que <b>Biome hace cumplir</b>, tipos generados desde la API y <b>487 pruebas</b> que corren sin red. Un proyecto de punta a punta, listo para leer.
    </td>
  </tr>
</table>

> **Pruébalo:** la app está publicada en **<https://sga.leandrorojas.tech>**. El ingreso solo admite cuentas habilitadas.

## 🧩 Qué hace

<table>
  <tr>
    <td width="33%" valign="top">
      <h4>📝 Matrícula guiada</h4>
      Valida requisitos, créditos, cruces de horario, cupos y deuda antes de matricular, y emite la constancia en <b>PDF con QR</b> verificable.
    </td>
    <td width="33%" valign="top">
      <h4>💳 Deudas y pagos</h4>
      El estudiante ve lo que debe y paga con <b>Stripe</b> (modo prueba). El pago queda registrado solo cuando Stripe lo confirma.
    </td>
    <td width="33%" valign="top">
      <h4>🧮 Notas en vivo</h4>
      El docente edita la fórmula y registra la unidad vigente. El alumno ve cada nota y su promedio apenas se guardan.
    </td>
  </tr>
  <tr>
    <td width="33%" valign="top">
      <h4>✅ Asistencia</h4>
      Marcas por clase, porcentaje de asistencia e inhabilitación automática al llegar al límite de faltas.
    </td>
    <td width="33%" valign="top">
      <h4>🗓️ Horario</h4>
      Vista de semana o de lista, con el detalle de cada clase. Se imprime y se exporta a <b>Excel</b>.
    </td>
    <td width="33%" valign="top">
      <h4>🏆 Plan y mérito</h4>
      Avance ciclo por ciclo, equivalencias, orden de mérito por periodo y reconocimiento en PDF para el podio.
    </td>
  </tr>
</table>

## 📸 Capturas

Todas con datos ficticios.

### 🎓 Estudiante

<div align="center">

<img src="docs/capturas/marco/matricula.png" alt="Matrícula: validación y cursos habilitados con sección y grupo" width="88%">

<sub><b>Matrícula</b> · requisitos, créditos, cruces y cupos validados antes de matricular</sub>

</div>

<div align="center">

<img src="docs/capturas/marco/horario.png" alt="Horario semanal con el detalle de una clase" width="88%">

<sub><b>Horario</b> · semana o lista, impresión y exportación a Excel</sub>

</div>

<div align="center">

<img src="docs/capturas/marco/calificaciones.png" alt="Registro de calificaciones: notas por unidad y fórmula" width="88%">

<sub><b>Calificaciones</b> · nota por unidad, promedio y fórmula</sub>

</div>

### 👩‍🏫 Docente

<div align="center">

<img src="docs/capturas/marco/espacio-docente.png" alt="Espacio de trabajo del docente: secciones, clases y calendario" width="88%">

<sub><b>Espacio de trabajo</b> · secciones, clase de ahora y calendario académico</sub>

</div>

<div align="center">

<img src="docs/capturas/marco/docente-horario.png" alt="Programación horaria del docente con el detalle de la clase" width="88%">

<sub><b>Programación horaria</b> · acceso directo a asistencia, notas y material de cada clase</sub>

</div>

<div align="center">

<img src="docs/capturas/marco/registro-notas.png" alt="Registro de notas de una sección" width="88%">

<sub><b>Registro de notas</b> · fórmula editable y exportación a Excel</sub>

</div>

<div align="center">

<img src="docs/capturas/marco/docente-material.png" alt="Material de clase por unidad y semana" width="88%">

<sub><b>Material de clase</b> · sílabo y archivos por semana</sub>

</div>

### 📱 Se adapta a cada pantalla

Una sola interfaz, tres tamaños: la ventana de escritorio, la tablet y el celular reorganizan el contenido sin perder funciones.

<div align="center">

<img src="docs/capturas/marco/responsive.png" alt="La misma app en escritorio, tablet y celular" width="100%">

<sub><b>Escritorio</b> · <b>tablet (768 px)</b> · <b>celular (390 px)</b></sub>

</div>

<br>

<div align="center">

<img src="docs/capturas/marco/celular-docente-inicio.png" alt="Inicio del docente en el celular" width="24%">
<img src="docs/capturas/marco/celular-docente-horario.png" alt="Programación horaria del docente en el celular" width="24%">
<img src="docs/capturas/marco/celular-docente-material.png" alt="Material de clase del docente en el celular" width="24%">
<img src="docs/capturas/marco/celular-inicio.png" alt="Inicio del estudiante en el celular" width="24%">

<sub><b>Inicio</b> · <b>Horario</b> · <b>Material de clase</b> · <b>Vista del estudiante</b></sub>

</div>

<br>

<div align="center">

<img src="docs/capturas/marco/ingreso.png" alt="Pantalla de ingreso al Sistema de Gestión Académica" width="80%">

<sub><b>Ingreso</b> · con Google, o con código y contraseña</sub>

</div>

## 🏛️ Arquitectura

<div align="center">

<img src="docs/arquitectura.jpg" alt="Arquitectura de SGA: frontend en Vercel, API en Render, y los servicios Clerk, Stripe, Cloudinary y Neon" width="100%">

<sub>De izquierda a derecha: quién usa el sistema, el frontend, la API con sus módulos y los servicios externos.
Abajo, el camino de un cambio hasta producción.</sub>

</div>

- El **frontend** es una SPA en React que vive en Vercel y habla con la API por REST (`/api/v1`) con el token de Clerk.
- La **API** verifica ese token sin llamar a Clerk, aplica las reglas y guarda todo en PostgreSQL (Neon).
- **Stripe** cobra en su propia página y avisa a la API con un webhook firmado; **Cloudinary** guarda los sílabos y el material.
- Cada cambio entra por un PR a `develop`, pasa el CI (lint, tipos y pruebas) y recién después llega a `main`, que despliega solo.

## 🧭 Funciones

**Ingreso** con [Clerk](https://clerk.com): con Google, o con código y contraseña; incluye recuperar la contraseña.
El rol decide el menú.

<details open>
<summary><b>🎓 Estudiante</b> · 10 ventanas</summary>
<br>

| | Ventana | Qué permite |
|:-:|---|---|
| 🏠 | Espacio de trabajo | clases de hoy, estado de la matrícula y de la deuda, accesos directos |
| 📝 | Matrícula | elegir sección y grupo, ver la validación (requisitos, créditos, cruces, cupos, deuda), matricular e imprimir la constancia en PDF con QR |
| 💳 | Deudas y pagos | pendientes y pagos hechos; pago con Stripe en **modo prueba** |
| 📚 | Mis Cursos | cursos del periodo actual y de los pasados |
| 🗓️ | Programación Horaria | vista de semana o lista, imprimir y exportar a Excel |
| 📎 | Sílabo y material | sílabo y material por semana de cada curso |
| 🧮 | Registro de Calificaciones | cada nota guardada, la de cada unidad, el promedio y la fórmula |
| ✅ | Registro de Asistencia | marcas por clase, porcentaje e inhabilitación |
| 🧭 | Plan Académico | avance ciclo por ciclo, equivalencias, otros planes de la carrera e impresión |
| 🏆 | Orden de Mérito | puesto y promedio por periodo; reconocimiento en PDF para el podio |

</details>

<details open>
<summary><b>👩‍🏫 Docente</b> · 6 ventanas</summary>
<br>

| | Ventana | Qué permite |
|:-:|---|---|
| 🏠 | Espacio de trabajo | clase de ahora, sus secciones y el calendario académico |
| 👥 | Secciones y alumnos | lista de cada sección con notas, promedio y asistencia |
| 🗓️ | Programación Horaria | sus clases de la semana, con acceso al registro de cada una |
| 🧮 | Registro de Notas | editar la fórmula, registrar las notas de la unidad vigente y exportar a Excel |
| ✅ | Registro de Asistencia | marcar la asistencia de cada sesión |
| 📎 | Material de clase | subir sílabo y archivos, agregar enlaces, renombrar y quitar |

</details>

**🔎 Verificación pública:** `/verificar/<código>` comprueba un documento emitido. Es la página que abre el QR de la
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

### 🛡️ Hecho con cuidado

- **Tipos de punta a punta:** los tipos de la API se generan desde su OpenAPI, así que el front y el back no se desalinean sin avisar.
- **Capas con reglas:** el código se importa en un solo sentido, `shared → features → app`, y Biome lo hace cumplir.
- **487 pruebas** con Vitest, Testing Library y MSW. No necesitan backend ni Clerk, y toda petición sin simular falla la prueba.
- **Escritorio y celular:** cada ventana se pensó para las dos, y las que se imprimen tienen su propia hoja de impresión.
- **Sistema de diseño documentado:** colores, letra, espacios y clases en [DESIGN-SYSTEM](docs/DESIGN-SYSTEM.md).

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

<details>
<summary><b>Estructura del código</b></summary>
<br>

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

</details>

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
