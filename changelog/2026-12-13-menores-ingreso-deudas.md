# fix: detalles del ingreso y de deudas y pagos

- **Fecha:** 2026-12-13
- **PR:** https://github.com/leandro291/sga-frontend/pull/44
- **Spec:** build normal

## Qué cambió
- Contraseña nueva sin las mayúsculas, minúsculas, números o símbolos que pide Clerk (`form_password_no_*`): ahora lo
  dice, en vez de «No se pudo ingresar».
- Recuperar contraseña: el límite de intentos de una cuenta que existe ya no se avisa; se ve igual que una que no existe.
- «Deudas y pagos»: si falla una relectura, las tablas ya cargadas se quedan en pantalla.

## Por qué
Hallazgos menores de la revisión de los PR #43 y #20.

## Riesgo
Bajo. Quien agote de verdad los intentos al recuperar no verá «Demasiados intentos»: verá «código incorrecto» o nada.
La respuesta de la API de Clerk y su tiempo siguen distinguiendo las cuentas; se corta activando «user enumeration
protection» en el Dashboard.
