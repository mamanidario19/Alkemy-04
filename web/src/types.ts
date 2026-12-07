/**
 * Producto del catálogo de Feria Andina consumido desde GET /api/productos.
 */
export interface Producto {
  id: number;
  nombre: string;
  precio: number;
  stock: number;
  categoria: string;
}
