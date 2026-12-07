---
name: nuevo-endpoint
description: Crea un endpoint REST en Express siguiendo el contrato aprobado en docs/api-pedidos.md y las convenciones de AGENTS.md. Usar cuando se implementa una ruta nueva en /api.
---

# Nuevo endpoint REST · Feria Andina

## Rol
Actuá como desarrollador backend senior en Node.js, Express y TypeScript estricto trabajando en Feria Andina.

## Objetivo
Implementar un nuevo endpoint REST completo (ruta, validación en la puerta, controlador, servicio y tests con Vitest + Supertest) respetando exactamente el contrato documentado en `docs/api-pedidos.md` y las reglas de `AGENTS.md`.

## Contexto
- Reglas y convenciones generales: `AGENTS.md`.
- Modelo de datos, contratos, estructura y tabla de errores: `docs/api-pedidos.md`.
- Referencia de estilo TypeScript estricto y tests con Vitest en este repo: `web/src/carrito/calcularTotal.ts` y `web/src/carrito/calcularTotal.test.ts`.
- La arquitectura de `/api` separa responsabilidades en `api/src/rutas/`, `api/src/validaciones/`, `api/src/controladores/`, `api/src/servicios/` y `api/data/`.

## Restricciones
- TypeScript estricto: prohibido usar `any`. Tipar explícitamente parámetros, body y respuestas HTTP.
- Nombres del dominio en español (`cooperativa`, `producto`, `pedido`, `estado`).
- Validar todos los parámetros en la puerta antes de invocar al servicio (`400` con `{ error: string }`).
- Control de acceso obligatorio: verificar pertenencia por `cooperativaId` y responder `404` si el recurso no existe o pertenece a otra cooperativa.
- Nunca exponer `stack` ni `error.message` interno en respuestas `500`.
- No agregar dependencias nuevas sin avisar y acordarlo previamente.
- No leer ni modificar archivos `.env` ni hardcodear secretos.
- Mostrar primero el plan de archivos a crear/modificar y esperar aprobación antes de escribir código.

## Ejemplos few-shot (estilo de tests y validaciones del proyecto)

### Ejemplo 1 · Validación de entrada inválida (`400`)
```ts
it('rechaza un pedido sin ítems devolviendo 400', async () => {
  const res = await request(app)
    .post('/api/pedidos')
    .send({ cooperativaId: 1, items: [] });

  expect(res.status).toBe(400);
  expect(res.body).toEqual({ error: 'El pedido debe incluir al menos un ítem' });
});
```

### Ejemplo 2 · Regla de negocio / stock insuficiente (`409`)
```ts
it('rechaza un pedido que supera el stock disponible devolviendo 409', async () => {
  const res = await request(app)
    .post('/api/pedidos')
    .send({ cooperativaId: 1, items: [{ productoId: 1, cantidad: 999 }] });

  expect(res.status).toBe(409);
  expect(res.body).toEqual({ error: 'Sin stock suficiente' });
});
```

### Ejemplo 3 · Aislamiento entre cooperativas (`404`)
```ts
it('devuelve 404 si una cooperativa intenta modificar un pedido de otra cooperativa', async () => {
  const res = await request(app)
    .patch('/api/pedidos/1/estado')
    .set('x-cooperativa-id', '2')
    .send({ estado: 'preparado' });

  expect(res.status).toBe(404);
  expect(res.body).toEqual({ error: 'Pedido no encontrado' });
});
```

## Formato de salida
1. Plan breve con lista de archivos a crear o editar y responsabilidad de cada uno.
2. Código de cada archivo en bloques separados con su ruta exacta.
3. Lista de casos borde cubiertos y resultado esperado de `npm test` y `npm run typecheck`.
