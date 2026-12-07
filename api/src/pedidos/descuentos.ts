const MINIMO_UNIDADES_MAYORISTA = 10;
const PORCENTAJE_DESCUENTO_MAYORISTA = 0.1;
const SIN_DESCUENTO = 0;
const ENVIO_GRATIS_DESDE = 50000;
const COSTO_ENVIO_ESTANDAR = 3500;
const ENVIO_SIN_COSTO = 0;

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

  const esCompraMayorista = cantidad >= MINIMO_UNIDADES_MAYORISTA;
  return esCompraMayorista ? PORCENTAJE_DESCUENTO_MAYORISTA : SIN_DESCUENTO;
}

/**
 * Calcula el costo de envío para un pedido.
 * Envío gratis para totales estrictamente mayores a $50.000; $3.500 en caso contrario; null si no tiene ítems.
 */
export function calcularCostoEnvio(pedido: PedidoParaEnvio): number | null {
  if (pedido.items.length === 0) {
    return null;
  }

  return pedido.total > ENVIO_GRATIS_DESDE
    ? ENVIO_SIN_COSTO
    : COSTO_ENVIO_ESTANDAR;
}
