# Instrucciones de GitHub Copilot · Feria Andina

Estas reglas complementan `AGENTS.md` en la raíz del repositorio y mantienen coherencia total con él.

## Stack del proyecto
- **Frontend (`/web`):** React, TypeScript estricto, Redux Toolkit, CSS Modules.
- **Backend (`/api`):** Node.js, Express, TypeScript estricto.
- **Testing:** Vitest y Testing Library.

## Comandos del repositorio
- `npm install` — instalar dependencias.
- `npm test` — correr la suite de pruebas con Vitest.
- `npm run typecheck` — validar tipos con `tsc --noEmit`.

## Convenciones obligatorias
- Usar TypeScript en modo estricto; nunca utilizar `any`.
- Nombrar variables, funciones, tipos y archivos del dominio en español (`producto`, `pedido`, `cooperativa`, `carrito`).
- Documentar funciones públicas con TSDoc breve y preciso.
- Incluir tests con Vitest que verifiquen tanto el comportamiento esperado como los casos de error y borde.
- Redactar commits chicos siguiendo Conventional Commits (`feat:`, `fix:`, `docs:`, `test:`, `chore:`).

## Restricciones
- No instalar dependencias nuevas sin avisar previamente.
- No incluir secretos, tokens ni archivos `.env` en el repositorio ni en sugerencias.
- No alterar la estructura de carpetas acordada (`/web`, `/api`, `/docs`).
