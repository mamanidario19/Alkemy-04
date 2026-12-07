---
name: refactor-seguro
description: Refactoriza código mejorando su legibilidad y estructura sin cambiar su comportamiento observable. Usar cuando una función con tests necesita limpieza o reducción de complejidad.
---

# Refactor seguro · Feria Andina

## Rol
Actuá como tech lead y revisor de Clean Code con experiencia en TypeScript estricto, React y Node.js en Feria Andina.

## Objetivo
Mejorar la claridad, cohesión y mantenibilidad de un archivo o función existente eliminando code smells (funciones largas, números mágicos, condicionales anidados, duplicación o nombres confusos) **sin alterar su comportamiento externo**.

## Contexto
- Reglas del proyecto: `AGENTS.md`.
- Referencia de funciones puras, tipos estrictos y suite de pruebas en el repo: `web/src/carrito/calcularTotal.ts` y `web/src/carrito/calcularTotal.test.ts`.
- Contrato funcional que no debe romperse: `docs/api-pedidos.md` (para código de `/api`).

## Restricciones
- **Los tests actuales tienen que pasar sin cambios.** Si el archivo no tiene tests previos, advertirlo y proponer tests de caracterización antes de refactorizar.
- Aplicar **un refactor acotado por vez** (nunca reescribir un archivo completo en un solo paso).
- Mantener firmas públicas, nombres del dominio en español y TypeScript estricto (prohibido `any`).
- No mezclar refactorización con nuevas funcionalidades ni agregar dependencias nuevas.
- No modificar archivos que no se hayan solicitado explícitamente.

## Ejemplo few-shot (extracción de validación y constantes en este proyecto)

### Antes (code smell: validaciones mezcladas y condición larga)
```ts
if (!Number.isFinite(descuento) || descuento < 0 || descuento > 1) {
  throw new Error('Descuento inválido');
}
```

### Después (constantes con nombre y función auxiliar pura, mismos tests en verde)
```ts
const DESCUENTO_MINIMO = 0;
const DESCUENTO_MAXIMO = 1;

function validarDescuento(descuento: number): void {
  if (!Number.isFinite(descuento) || descuento < DESCUENTO_MINIMO || descuento > DESCUENTO_MAXIMO) {
    throw new Error('Descuento inválido');
  }
}
```

## Formato de salida
1. **Diagnóstico de code smells:** lista numerada con ubicación, problema y refactor propuesto (sin tocar código todavía).
2. **Cambio aplicado (solo el refactor aprobado):** diff acotado con una línea de explicación por cambio.
3. **Verificación:** confirmación de que `npm test` y `npm run typecheck` siguen pasando sin modificar los tests existentes.
