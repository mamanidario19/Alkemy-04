import { calcularDescuento } from './descuentos.js';
import type {
  EstadoPedido,
  ItemPedidoEntrada,
  ItemPedidoGuardado,
  PedidoGuardado,
  RepositorioPedidosMemoria,
} from './pedidos.repositorio.js';

/**
 * Error controlado de dominio que transporta su código HTTP (400, 401, 404, 409).
 */
export class ErrorDominio extends Error {
  public readonly status: number;

  constructor(status: number, mensaje: string) {
    super(mensaje);
    this.name = 'ErrorDominio';
    this.status = status;
  }
}

export interface CrearPedidoInput {
  cooperativaId: number;
  items: readonly ItemPedidoEntrada[];
}

const TRANSICIONES_VALIDAS: Readonly<Record<EstadoPedido, EstadoPedido | null>> = {
  recibido: 'preparado',
  preparado: 'entregado',
  entregado: null,
};

/**
 * Valida stock de todos los ítems de manera atómica, descuenta inventario y crea el pedido en estado "recibido".
 */
export function crearPedido(
  repo: RepositorioPedidosMemoria,
  entrada: CrearPedidoInput,
): PedidoGuardado {
  const cantidadesPorProducto = new Map<number, number>();
  for (const item of entrada.items) {
    const acumulada = cantidadesPorProducto.get(item.productoId) ?? 0;
    cantidadesPorProducto.set(item.productoId, acumulada + item.cantidad);
  }

  const itemsGuardados: ItemPedidoGuardado[] = [];
  let total = 0;

  for (const [productoId, cantidadTotal] of cantidadesPorProducto.entries()) {
    const producto = repo.obtenerProducto(productoId);
    if (!producto || producto.cooperativaId !== entrada.cooperativaId) {
      throw new ErrorDominio(404, 'Producto no encontrado');
    }
    if (cantidadTotal > producto.stock) {
      throw new ErrorDominio(409, 'Sin stock suficiente');
    }

    const descuento = calcularDescuento(cantidadTotal);
    const subtotal = producto.precio * cantidadTotal * (1 - descuento);
    total += subtotal;

    itemsGuardados.push({
      productoId: producto.id,
      nombreProducto: producto.nombre,
      cantidad: cantidadTotal,
      precioUnitario: producto.precio,
      descuentoAplicado: descuento,
    });
  }

  for (const [productoId, cantidadTotal] of cantidadesPorProducto.entries()) {
    repo.descontarStock(productoId, cantidadTotal);
  }

  const ahora = new Date().toISOString();
  return repo.crearPedido({
    cooperativaId: entrada.cooperativaId,
    estado: 'recibido',
    items: itemsGuardados,
    total: Math.round((total + Number.EPSILON) * 100) / 100,
    creadoEn: ahora,
    actualizadoEn: ahora,
  });
}

/**
 * Cambia el estado de un pedido siguiendo únicamente el orden recibido -> preparado -> entregado
 * y verificando que el pedido pertenezca a la cooperativa autenticada (OWASP A01).
 */
export function cambiarEstadoPedido(
  repo: RepositorioPedidosMemoria,
  pedidoId: number,
  nuevoEstado: EstadoPedido,
  cooperativaAutenticadaId: number,
): PedidoGuardado {
  const pedido = repo.obtenerPedido(pedidoId);
  if (!pedido || pedido.cooperativaId !== cooperativaAutenticadaId) {
    throw new ErrorDominio(404, 'Pedido no encontrado');
  }

  const siguienteEsperado = TRANSICIONES_VALIDAS[pedido.estado];
  if (siguienteEsperado !== nuevoEstado) {
    throw new ErrorDominio(400, 'Transición de estado inválida');
  }

  const actualizado = repo.actualizarEstadoPedido(
    pedidoId,
    nuevoEstado,
    new Date().toISOString(),
  );
  if (!actualizado) {
    throw new ErrorDominio(404, 'Pedido no encontrado');
  }

  return actualizado;
}
