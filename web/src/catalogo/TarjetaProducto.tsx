import type { Producto } from '../types.js';
import estilos from './TarjetaProducto.module.css';

export interface TarjetaProductoProps {
  producto: Producto;
}

const formateadorPesos = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  maximumFractionDigits: 0,
});

/**
 * Muestra la información principal de un producto del catálogo de Feria Andina:
 * nombre como encabezado, categoría, precio en pesos argentinos y stock disponible.
 * Si el stock es 0, muestra "Sin stock" y oculta el precio.
 *
 * @example
 * ```tsx
 * <TarjetaProducto
 *   producto={{ id: 1, nombre: 'Poncho de llama', precio: 45000, stock: 3, categoria: 'textil' }}
 * />
 * ```
 */
export function TarjetaProducto({ producto }: TarjetaProductoProps) {
  const tieneStock = producto.stock > 0;

  return (
    <article className={estilos.tarjeta}>
      <h3 className={estilos.nombre}>{producto.nombre}</h3>
      <p className={estilos.categoria}>{producto.categoria}</p>
      {tieneStock ? (
        <>
          <p className={estilos.precio}>{formateadorPesos.format(producto.precio)}</p>
          <p className={estilos.stock}>Stock: {producto.stock}</p>
        </>
      ) : (
        <p className={estilos.sinStock}>Sin stock</p>
      )}
    </article>
  );
}
