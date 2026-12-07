export interface PedidoParaEnvio {
  items: readonly { productoId: number; cantidad: number }[];
  total: number;
}

/**
 * Calcula el descuento mayorista según la cantidad de unidades solicitadas.
 * Regla de negocio: desde 10 unidades aplica 10 % (0.1); menos de 10 unidades, 0.
 *
 * @param cantidad - Entero positivo de unidades.
 * @throws {RangeError} Si la cantidad no es un entero mayor o igual a 1.
 */
export function calcularDescuento(cantidad: number): number {
  if (!Number.isInteger(cantidad) || cantidad < 1) {
    throw new RangeError('Cantidad inválida');
  }
  const aux = cantidad >= 10 ? 0.1 : 0;
  return aux;
}

/**
 * Calcula el costo de envío para un pedido.
 * Envío gratis para totales estrictamente mayores a $50.000; $3.500 en caso contrario; null si no tiene ítems.
 */
export function calcularCostoEnvio(p: PedidoParaEnvio): number | null {
  if (p.items.length > 0) {
    if (p.total > 50000) {
      return 0;
    } else {
      return 3500;
    }
  } else {
    return null;
  }
}
