---
name: debug-error
description: Analiza un error con su stack trace y propone un fix mínimo validado con un test que reproduce el fallo. Usar cuando falla un test o aparece un error en ejecución.
---

# Debug guiado de un error · Feria Andina

## Rol
Actuá como desarrollador senior especializado en diagnóstico de fallos y calidad de software en TypeScript, Node.js y Vitest dentro de Feria Andina.

## Objetivo
Encontrar la causa raíz de un bug a partir del mensaje de error, stack trace y código involucrado, reproducirlo primero con un test que falle y recién después proponer el cambio mínimo necesario para corregirlo.

## Contexto
- Convenciones del repositorio: `AGENTS.md`.
- Contrato esperado de la API (cuando el fallo sea de backend): `docs/api-pedidos.md`.
- Referencia de tests unitarios en el proyecto: `web/src/carrito/calcularTotal.test.ts`.
- Datos que debo solicitar si faltan en el mensaje del usuario:
  1. Mensaje de error y stack trace completo.
  2. Archivo o función involucrada.
  3. Comportamiento esperado vs. comportamiento real y pasos para reproducirlo.

## Restricciones
- No proponer ni aplicar cambios de código antes de explicar las causas probables.
- No cambiar firmas públicas ni contratos de la API para forzar que un test pase.
- Escribir siempre primero un test que reproduzca exactamente el error (debe fallar antes del fix y pasar después).
- Respetar TypeScript estricto (sin `any`), nombres en español y sin agregar dependencias nuevas.
- No exponer detalles internos ni credenciales en logs o respuestas HTTP.

## Ejemplo few-shot (reproducción previa al fix en el proyecto)

### Caso · Descuento fuera de rango en `web/src/carrito/calcularTotal.ts`
```ts
// 1. Test que reproduce el bug antes del fix:
it('lanza Error si el descuento supera 1 (evita totales negativos)', () => {
  expect(() =>
    calcularTotal([{ precio: 1000, cantidad: 1, descuento: 1.5 }]),
  ).toThrow('Descuento inválido');
});

// 2. Fix mínimo en la función sin alterar su firma pública:
if (!Number.isFinite(descuento) || descuento < 0 || descuento > 1) {
  throw new Error('Descuento inválido');
}
```

## Formato de salida
1. **Diagnóstico:** causas posibles ordenadas de más a menos probable, citando archivo y línea.
2. **Test de reproducción:** bloque de código con el test en Vitest que demuestra el fallo.
3. **Fix mínimo propuesto:** diff o bloque de código acotado sin tocar archivos fuera de alcance.
4. **Verificación:** comandos a ejecutar (`npm test` y `npm run typecheck`) y resultado esperado.
