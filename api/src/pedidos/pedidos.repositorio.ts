export type EstadoPedido = 'recibido' | 'preparado' | 'entregado';

export interface ProductoInventario {
  id: number;
  cooperativaId: number;
  nombre: string;
  precio: number;
  stock: number;
}

export interface ItemPedidoEntrada {
  productoId: number;
  cantidad: number;
}

export interface ItemPedidoGuardado {
  productoId: number;
  nombreProducto: string;
  cantidad: number;
  precioUnitario: number;
  descuentoAplicado: number;
}

export interface PedidoGuardado {
  id: number;
  cooperativaId: number;
  estado: EstadoPedido;
  items: ItemPedidoGuardado[];
  total: number;
  creadoEn: string;
  actualizadoEn: string;
}

/**
 * Base de prueba en memoria para pedidos e inventario (permite tests de integración reales sin mockear validaciones).
 */
export class RepositorioPedidosMemoria {
  private readonly productos: Map<number, ProductoInventario>;
  private readonly pedidos: Map<number, PedidoGuardado>;
  private siguientePedidoId: number;

  constructor(
    productosIniciales: readonly ProductoInventario[] = [],
    pedidosIniciales: readonly PedidoGuardado[] = [],
  ) {
    this.productos = new Map(
      productosIniciales.map((p) => [p.id, structuredClone(p)]),
    );
    this.pedidos = new Map(
      pedidosIniciales.map((ped) => [ped.id, structuredClone(ped)]),
    );
    const maxId = pedidosIniciales.reduce((max, p) => Math.max(max, p.id), 0);
    this.siguientePedidoId = maxId + 1;
  }

  obtenerProducto(id: number): ProductoInventario | undefined {
    const producto = this.productos.get(id);
    return producto ? structuredClone(producto) : undefined;
  }

  descontarStock(productoId: number, cantidad: number): void {
    const producto = this.productos.get(productoId);
    if (!producto) {
      throw new Error('Producto inexistente al descontar stock');
    }
    producto.stock -= cantidad;
  }

  crearPedido(datos: Omit<PedidoGuardado, 'id'>): PedidoGuardado {
    const nuevo: PedidoGuardado = {
      id: this.siguientePedidoId++,
      ...structuredClone(datos),
    };
    this.pedidos.set(nuevo.id, nuevo);
    return structuredClone(nuevo);
  }

  obtenerPedido(id: number): PedidoGuardado | undefined {
    const pedido = this.pedidos.get(id);
    return pedido ? structuredClone(pedido) : undefined;
  }

  listarPedidos(): PedidoGuardado[] {
    return Array.from(this.pedidos.values()).map((p) => structuredClone(p));
  }

  actualizarEstadoPedido(
    id: number,
    nuevoEstado: EstadoPedido,
    actualizadoEn: string,
  ): PedidoGuardado | undefined {
    const pedido = this.pedidos.get(id);
    if (!pedido) {
      return undefined;
    }
    pedido.estado = nuevoEstado;
    pedido.actualizadoEn = actualizadoEn;
    return structuredClone(pedido);
  }
}
