# feat: constancia de matrícula en PDF con QR (3.3, front)

- **Fecha:** 2026-12-09
- **PR:** pendiente
- **Spec:** 2026-12-09-constancia-matricula.md

## Qué cambió
- `schema.d.ts` regenerado con el back de la 3.3: `GET /api/v1/estudiante/constancia` (`application/pdf`).
- `useConstancia` (`useMutation` + `fetchClient.GET(..., { parseAs: 'blob' })`): el `<iframe>` no puede mandar el token de
  Clerk, así que el PDF se pide con `fetch` y se entrega como URL `blob:`. Un `404` u otro error queda en `error.cause`.
- Botón «Imprimir constancia» (`imprimir-constancia.tsx`) en «Mi matrícula»: solo con la matrícula completada; abre
  `VisorPDF` con el nombre `Constancia_Matricula_{periodo}_{numero}.pdf` y revoca la URL al cerrar. Mientras carga dice
  «Preparando…» (`aria-busy` y `aria-disabled`, el foco no se pierde); si falla, aviso «No se pudo abrir la constancia.
  Inténtalo de nuevo.» y el botón sigue disponible. En el celular es una fila de 44 px bajo el enlace de la matrícula.
- Fragmento del lienzo (`muestras/lienzo/espacio-estudiante.html`) y `ARCHITECTURE.md` al día.
- El nombre del archivo lo arma el front y no se lee de `Content-Disposition`: el navegador no deja leer ese encabezado
  entre orígenes (el back no lo expone en CORS).

## Por qué
Cierra la 3.3 en el front: el estudiante con la matrícula completada abre su constancia con cursos, horario, créditos y QR.

## Riesgo
Bajo. El QR del PDF lleva a `/verificar/{código}`, página que llega con la 3.4: hasta entonces da 404 en el front, así que
conviene mergear la 3.4 justo después. El botón «Imprimir constancia» cubre un ítem que había quedado fuera de la 2.1
(portada del estudiante). `MiMatricula` ahora usa `useMutation`: sus pruebas se montan dentro de un `QueryClientProvider`.
