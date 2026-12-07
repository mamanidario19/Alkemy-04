import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../hooks.js';
import { cargarProductos } from './catalogoSlice.js';
import { TarjetaProducto } from './TarjetaProducto.js';
import estilos from './Catalogo.module.css';

export interface CatalogoProps {
  cooperativaId: number;
}

/**
 * Pantalla del catálogo de productos de una cooperativa.
 * Consume el estado global de Redux Toolkit mediante hooks tipados,
 * maneja carga, error y estado vacío, y renderiza cada ítem con `TarjetaProducto`.
 *
 * @example
 * ```tsx
 * <Catalogo cooperativaId={1} />
 * ```
 */
export function Catalogo({ cooperativaId }: CatalogoProps) {
  const dispatch = useAppDispatch();
  const { productos, estado, error } = useAppSelector((s) => s.catalogo);

  useEffect(() => {
    void dispatch(cargarProductos({ cooperativaId }));
  }, [dispatch, cooperativaId]);

  if (estado === 'cargando') {
    return (
      <p className={estilos.mensaje} role="status">
        Cargando productos…
      </p>
    );
  }

  if (estado === 'error') {
    return (
      <p className={estilos.error} role="alert">
        {error ?? 'No pudimos cargar el catálogo.'}
      </p>
    );
  }

  if (estado === 'listo' && productos.length === 0) {
    return <p className={estilos.mensaje}>No hay productos disponibles.</p>;
  }

  return (
    <ul className={estilos.grilla}>
      {productos.map((producto) => (
        <li key={producto.id}>
          <TarjetaProducto producto={producto} />
        </li>
      ))}
    </ul>
  );
}
