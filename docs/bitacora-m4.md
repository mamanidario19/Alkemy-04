# Bitácora M4 · Calidad antes del deploy

## Tests
- **Regla elegida:** Descuento mayorista en `api/src/pedidos/descuentos.ts` (*desde 10 unidades aplica 10 % de descuento; envío gratis con total estrictamente mayor a \$50.000*) e integración de `POST /pedidos` con validación de stock y `PATCH /pedidos/:id/estado`.
- **Casos borde de la IA (`✅ validados` / `❌ descartados`):**
  - ✅ **Límites de descuento mayorista (`9`, `10`, `11` unidades):** validado e implementado con `it.each` en `api/tests/descuentos.test.ts` (evita el bug clásico `> 10` en lugar de `>= 10`).
  - ✅ **Valores inválidos de cantidad (`0`, `-1`, `2.5`, `NaN`, `Infinity`):** validado — rechazan con `RangeError` en unitario y `400 { error }` en `POST /pedidos`.
  - ✅ **Límites de envío gratis (`items: []` → `null`, `total: 50000` → `3500`, `total: 50001` → `0`):** validado e implementado.
  - ✅ **Stock insuficiente parcial en pedido multi-ítem (`409`):** validado en `api/tests/pedidos.test.ts` — verifica que si el segundo ítem supera el stock, el primero tampoco se descuenta (atomicidad).
  - ❌ **Descuento por cupón promocional vencido:** descartado — los cupones están fuera del alcance del MVP de Feria Andina.
  - ❌ **Cancelación de pedido con devolución de pago:** descartado — el MVP no incluye pagos en línea ni estado `cancelado`.
- **Qué mostró la cobertura (`npm run test:coverage` con `@vitest/coverage-v8`):**
  - Suite completa: **5 archivos · 46/46 tests en verde**.
  - Cobertura global: **93.53 % statements/líneas**, **87.69 % branches**, **96.66 % funciones** (`descuentos.ts` al **100 %**).
  - **Lectura crítica (qué no estaba cubierto):**
    - En la primera corrida (antes de sumar tests de seguridad) quedaron sin cubrir `pedidos.rutas.ts:103-105` (falta de cabecera `x-cooperativa-id` → `401`), lo que permitió detectarlo y agregar ese test (subiendo la cobertura de `pedidos.rutas.ts` de `79.79 %` a `84.84 %`).
    - Siguen sin cubrir ramas secundarias que conviene priorizar antes de producción: `api/src/pedidos/pedidos.servicio.ts:53-54` (`404` cuando un producto no pertenece a la cooperativa en `POST /pedidos`), `api/src/middlewares/manejadorErrores.ts:9-13` (`rutaNoEncontrada` `404`) y `web/src/catalogo/catalogoSlice.ts:40-41` (rechazo de red en `fetch`).

```text
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
-------------------|---------|----------|---------|---------|-------------------
All files          |   93.53 |    87.69 |   96.66 |   93.53 |
 api/src/pedidos   |   91.08 |    85.33 |     100 |   91.08 |
  descuentos.ts    |     100 |      100 |     100 |     100 |
  pedidos.rutas.ts |   84.84 |       80 |     100 |   84.84 | ...103-105,110-112
  pedidos.servicio |   95.06 |    88.23 |     100 |   95.06 | 53-54,113-114
 web/src/catalogo  |   97.89 |     87.5 |     100 |   97.89 |
```

---

## Refactors

Diagnóstico previo de **3 code smells** en `api/src/pedidos/descuentos.ts`:
1. **Números mágicos:** `10`, `0.1`, `50000` y `3500` escritos literalmente sin constante descriptiva.
2. **Condicionales anidados:** `if (p.items.length > 0) { if (p.total > 50000) ... }` en `calcularCostoEnvio`.
3. **Nombres confusos:** parámetro `p` y variable temporal `aux` en lugar de nombres del dominio.

| Smell | Archivo | Commit |
|---|---|---|
| Números mágicos (`10`, `0.1`, `50000`, `3500`) → constantes con nombre (`MINIMO_UNIDADES_MAYORISTA`, `ENVIO_GRATIS_DESDE`, etc.) | `api/src/pedidos/descuentos.ts` | `6389b18` (`refactor(pedidos): reemplazar números mágicos por constantes con nombre`) — 44/44 tests en verde sin cambios |
| Condicionales anidados + nombres confusos (`p`, `aux`) → retorno temprano + nombres del dominio (`pedido`, `esCompraMayorista`) | `api/src/pedidos/descuentos.ts` | `532ccca` (`refactor(pedidos): eliminar condicionales anidados y usar nombres de dominio`) — 44/44 tests en verde sin cambios |

---

## Code review (PR: https://github.com/mamanidario19/Alkemy-04/pull/1)

Revisión asistida por IA sobre el diff de `feat/m4-calidad` contra `main` (`AGENTS.md` como contexto):

| Comentario de la IA | Veredicto | Motivo |
|---|---|---|
| `api/src/pedidos/pedidos.servicio.ts:89`: `PATCH /pedidos/:id/estado` recibe `cooperativaAutenticadaId` pero no lo usa; cualquier cooperativa puede modificar pedidos ajenos (OWASP A01). | 🟢 correcto | Bloqueante real de seguridad. Se reprodujo con un test que devolvía `200` en vez de `404` y se corrigió en el commit de seguridad. |
| `api/src/pedidos/pedidos.rutas.ts:95`: validar `id` y `estado` antes de tocar el repositorio está bien, pero falta un test para el caso `401` sin cabecera `x-cooperativa-id`. | 🟢 correcto | Confirmado también en el reporte de cobertura (`pedidos.rutas.ts` líneas sin cubrir); se agregó el test correspondiente en `api/tests/pedidos.test.ts`. |
| `api/src/pedidos/pedidos.repositorio.ts:36`: instalar `lodash.cloneDeep` en vez de usar `structuredClone` para clonar los objetos del repositorio en memoria. | 🔴 incorrecto | Contradice `AGENTS.md` (no agregar dependencias innecesarias); Node.js 22+ incluye `structuredClone` de forma nativa y soporta los objetos planos del dominio sin librerías externas. |
| `api/src/pedidos/pedidos.rutas.ts:44`: separar la validación del body de `POST /pedidos` a un archivo `pedidos.validacion.ts` independiente. | 🟡 discutible | Mejora la separación cuando el módulo crezca con más endpoints, pero para 2 rutas actuales no bloquea el deploy; queda anotado como mejora incremental de Sprint 2. |

- **Mi observación (que la IA no hizo):** en `crearPedido` (`api/src/pedidos/pedidos.servicio.ts:38-42`), cuando un comprador manda el mismo `productoId` dividido en dos líneas del carrito (por ejemplo 6 + 4 unidades), la consolidación suma 10 unidades y dispara el descuento mayorista del 10 %. Desde negocio conviene confirmar explícitamente con la cooperativa *Manos de la Quebrada* si el descuento mayorista aplica por producto consolidado o por línea individual, y además sumar autenticación de rol `comprador` en `POST /pedidos` cuando se integre `RF1`.

---

## Seguridad
- **`npm audit` y revisión de secretos:**
  - **Secretos en repo e historial:** se inspeccionaron todos los archivos trackeados (`git ls-files`) y todo el historial (`git log --all --name-only`) buscando `.env`, claves o credenciales; resultado: **0 secretos ni archivos `.env` expuestos**, y `.gitignore` excluye `.env` y `node_modules/`.
  - **`npm audit`:** **0 vulnerabilidades en dependencias de producción** (`express`, `react`, `react-dom`, `@reduxjs/toolkit`, `react-redux`). Se reportaron **7 vulnerabilidades únicamente en `devDependencies`** (`vitest@3.2.7` / `@vitest/coverage-v8@3.2.7` → `tinypool`, `@vitest/mocker`, `glob`, `minimatch`) cuya corrección requiere un salto de versión mayor (`vitest@5.1.2`, *breaking change*). Siguiendo el criterio del módulo, **no se ejecutó `npm audit fix --force` a ciegas**; queda planificado probar la migración a Vitest 5 en una rama dedicada.
- **Vulnerabilidad corregida:** `PATCH /pedidos/:id/estado` permitía que cualquier cooperativa autenticada modificara el estado de pedidos pertenecientes a otra cooperativa porque `cambiarEstadoPedido` ignoraba `cooperativaAutenticadaId`. Se corrigió validando `pedido.cooperativaId !== cooperativaAutenticadaId` y respondiendo `404` (`{ error: 'Pedido no encontrado' }`) en lugar de `403` para no confirmar la existencia de pedidos ajenos.
  - **Categoría OWASP Top 10:2025:** **A01 · Broken Access Control**.
- **Test que lo demuestra:** `PATCH /pedidos/:id/estado > OWASP A01: rechaza con 404 si una cooperativa intenta modificar un pedido de otra cooperativa` en `api/tests/pedidos.test.ts`.
  - **Antes del fix:** el test falló devolviendo `200` (`AssertionError: expected 200 to be 404`) y cambiando el estado del pedido ajeno.
  - **Después del fix:** el test pasó en verde devolviendo `404` y confirmando que el pedido permaneció en `'recibido'` (`46/46` tests en verde).

---

## Reflexión
- **Caso borde que propuso la IA útil vs. sin sentido:** útil, los límites exactos `9 / 10 / 11` y la atomicidad ante stock insuficiente en un segundo ítem; sin sentido para el MVP, cupones de descuento vencidos y devolución de pagos en línea.
- **Comentario más difícil de evaluar:** separar `pedidos.validacion.ts` (suena correcto en arquitectura grande, pero requiere criterio para distinguir entre una mejora deseable y un bloqueante real antes del deploy).
- **Regla nueva para `AGENTS.md`:** *"Todo endpoint que opere sobre un recurso con `cooperativaId` debe verificar pertenencia contra el usuario autenticado, responder `404` ante recursos ajenos e incluir un test de control de acceso que reproduzca el intento cruzado entre dos cooperativas."*
