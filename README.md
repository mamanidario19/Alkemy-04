# Feria Andina · Módulo 4 (`Alkemy-04`)

Repositorio de la actividad práctica del **Módulo 4 · Calidad de Software con IA** (Alkemy · Jujuy): tests con casos borde y cobertura real, refactors de Clean Code en commits separados, code review asistido con veredictos y corrección de seguridad OWASP Top 10:2025.

## Entregables principales
- **Tests con casos borde y cobertura:**
  - `api/tests/descuentos.test.ts`: 15 tests unitarios (límites `9/10/11`, valores inválidos, envío gratis `50000/50001`).
  - `api/tests/pedidos.test.ts`: 12 tests de integración con Supertest y base de prueba real (`POST /pedidos` `201`/`400`/`409` atómico y `PATCH /pedidos/:id/estado` con test de seguridad OWASP A01).
  - Suite completa: **46/46 tests en verde** y **93.53 % de cobertura de líneas** con `@vitest/coverage-v8`.
- **Refactors de Clean Code:** 2 refactors en commits separados sobre `api/src/pedidos/descuentos.ts` (`6389b18` constantes con nombre y `532ccca` retorno temprano + nombres de dominio).
- **Seguridad (OWASP A01 · Broken Access Control):** fix de aislamiento por cooperativa en `api/src/pedidos/pedidos.servicio.ts` validado con test que fallaba (`200`) antes del fix y pasa (`404`) después.
- **Bitácora completa:** [docs/bitacora-m4.md](./docs/bitacora-m4.md).

## Cómo ejecutar localmente
```bash
npm install
npm run typecheck
npm test
npm run test:coverage
```
