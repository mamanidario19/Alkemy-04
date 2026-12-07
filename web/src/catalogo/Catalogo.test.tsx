import { cleanup, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { crearStore } from '../store.js';
import { Catalogo } from './Catalogo.js';

describe('Catalogo (Redux Toolkit + Testing Library)', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('carga productos desde /api/productos y muestra cada tarjeta con su estado de stock', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify([
          {
            id: 1,
            nombre: 'Poncho de llama',
            precio: 45000,
            stock: 3,
            categoria: 'textil',
          },
          {
            id: 2,
            nombre: 'Vasija de cerámica negra',
            precio: 18000,
            stock: 0,
            categoria: 'artesania',
          },
        ]),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    render(
      <Provider store={crearStore()}>
        <Catalogo cooperativaId={1} />
      </Provider>,
    );

    expect(screen.getByRole('status').textContent).toContain('Cargando productos');
    expect(
      await screen.findByRole('heading', { name: 'Poncho de llama' }),
    ).toBeTruthy();
    expect(
      screen.getByRole('heading', { name: 'Vasija de cerámica negra' }),
    ).toBeTruthy();
    expect(screen.getByText('Sin stock')).toBeTruthy();
  });

  it('informa el estado vacío cuando la cooperativa no tiene productos', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify([]), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    render(
      <Provider store={crearStore()}>
        <Catalogo cooperativaId={2} />
      </Provider>,
    );

    expect(
      await screen.findByText('No hay productos disponibles.'),
    ).toBeTruthy();
  });

  it('muestra una alerta accesible cuando falla la carga del catálogo', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ error: 'Error interno del servidor' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    render(
      <Provider store={crearStore()}>
        <Catalogo cooperativaId={1} />
      </Provider>,
    );

    const alerta = await screen.findByRole('alert');
    expect(alerta.textContent).toContain('No se pudo cargar el catálogo');
  });
});
