import { describe, expect, it } from 'vitest';
import {
  calcularCostoEnvio,
  calcularDescuento,
} from '../src/pedidos/descuentos.js';

describe('calcularDescuento (regla mayorista: desde 10 unidades, 10 %)', () => {
  it.each([
    [1, 0],
    [9, 0],
    [10, 0.1],
    [11, 0.1],
    [50, 0.1],
  ])('con %s unidades, el descuento es %s', (cantidad, esperado) => {
    expect(calcularDescuento(cantidad)).toBe(esperado);
  });

  it.each([0, -1, -10, 2.5, Number.NaN, Number.POSITIVE_INFINITY])(
    'rechaza cantidad inválida (%s) con RangeError',
    (cantidadInvalida) => {
      expect(() => calcularDescuento(cantidadInvalida)).toThrow(RangeError);
    },
  );
});

describe('calcularCostoEnvio (gratis > $50.000, $3.500 en caso contrario)', () => {
  it('devuelve null si el pedido no tiene ítems', () => {
    expect(calcularCostoEnvio({ items: [], total: 0 })).toBeNull();
  });

  it.each([
    [10000, 3500],
    [50000, 3500],
    [50001, 0],
  ])('para un pedido con ítems y total %s, el envío es %s', (total, esperado) => {
    expect(
      calcularCostoEnvio({
        items: [{ productoId: 1, cantidad: 1 }],
        total,
      }),
    ).toBe(esperado);
  });
});
