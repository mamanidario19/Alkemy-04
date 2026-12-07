import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import type { Producto } from '../types.js';
import { TarjetaProducto } from './TarjetaProducto.js';

const productoBase: Producto = {
  id: 1,
  nombre: 'Poncho de llama',
  precio: 45000,
  stock: 3,
  categoria: 'textil',
};

describe('TarjetaProducto', () => {
  afterEach(() => {
    cleanup();
  });

  it('muestra el nombre como encabezado, el precio en pesos y el stock disponible', () => {
    render(<TarjetaProducto producto={productoBase} />);

    expect(
      screen.getByRole('heading', { name: 'Poncho de llama' }),
    ).toBeTruthy();
    expect(screen.getByText(/\$\s*45\.000/)).toBeTruthy();
    expect(screen.getByText('Stock: 3')).toBeTruthy();
    expect(screen.queryByText('Sin stock')).toBeNull();
  });

  it('cuando el stock es 0 muestra "Sin stock" y no muestra el precio', () => {
    render(<TarjetaProducto producto={{ ...productoBase, stock: 0 }} />);

    expect(
      screen.getByRole('heading', { name: 'Poncho de llama' }),
    ).toBeTruthy();
    expect(screen.getByText('Sin stock')).toBeTruthy();
    expect(screen.queryByText(/\$/)).toBeNull();
    expect(screen.queryByText(/Stock:/)).toBeNull();
  });
});
