# Feria Andina · Instrucciones para Agentes de IA

## Stack
- **Frontend (`/web`):** React, TypeScript (modo estricto), Redux Toolkit, CSS Modules, Testing Library.
- **Backend (`/api`):** Node.js, Express, TypeScript (modo estricto), PostgreSQL / SQL con consultas parametrizadas.
- **Testing:** Vitest, Supertest y Testing Library.

## Comandos
- **Instalar dependencias:** `npm install`
- **Ejecutar tests (back y front):** `npm test`
- **Verificar tipos (TypeScript estricto):** `npm run typecheck`

## Convenciones
- **TypeScript estricto:** prohibido usar `any` ni `as unknown as`. Tipar explícitamente props, hooks, parámetros y respuestas HTTP.
- **Idioma del dominio:** nombres de variables, funciones, tipos, rutas y componentes en español (`producto`, `catalogo`, `cooperativa`, `tarjetaProducto`).
- **Backend (`/api`):**
  - Validar todos los parámetros en la puerta antes de consultar la base (`400` con `{ error }`).
  - Usar siempre consultas SQL parametrizadas (`$1`, `$2`, ...) y traer únicamente las columnas que consume el frontend.
  - En errores `500`, devolver un mensaje genérico y registrar el detalle en el log; nunca exponer stack ni errores internos de la base.
- **Frontend (`/web`):**
  - Estado compartido en Redux Toolkit (`createSlice`, `createAsyncThunk`) con estados `inicial | cargando | listo | error`; no guardar datos derivados.
  - Usar hooks tipados (`useAppSelector`, `useAppDispatch`), dependencias completas en `useEffect`, `key` estables (nunca `key={index}`), CSS Modules y HTML accesible (`role="alert"`, encabezados semánticos).
- **Terminado = código + tests + documentación (TSDoc):** cada función, endpoint y componente exportado incluye TSDoc y tests que fallen si se rompe la regla.
- **Commits:** Conventional Commits (`feat:`, `fix:`, `docs:`, `test:`, `chore:`), chicos y atómicos.

## No hacer
- No usar `any` ni `key={index}`.
- No concatenar valores del usuario dentro de strings SQL.
- No agregar dependencias nuevas sin avisar y acordarlo previamente.
- No leer, crear ni subir archivos `.env` ni credenciales.
- No hacer `git push` sin confirmación explícita.
