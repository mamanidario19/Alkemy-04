import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { crearApp } from '../src/app.js';
import { DbProductosMemoria } from '../src/data/dbMemoria.js';
import {
  RepositorioPedidosMemoria,
  type PedidoGuardado,
  type ProductoInventario,
} from '../src/pedidos/pedidos.repositorio.js';

function crearAppPedidos(
  productos: readonly ProductoInventario[],
  pedidos: readonly PedidoGuardado[] = [],
) {
  const db = new DbProductosMemoria([]);
  const repoPedidos = new RepositorioPedidosMemoria(productos, pedidos);
  const app = crearApp(db, repoPedidos);
  return { app, repoPedidos };
}

describe('POST /pedidos (integración con Supertest y base de prueba)', () => {
  it('crea un pedido válido (201) en estado recibido y descuenta stock real', async () => {
    const { app, repoPedidos } = crearAppPedidos([
      { id: 7, cooperativaId: 1, nombre: 'Poncho de llama', precio: 10000, stock: 12 },
    ]);

    const res = await request(app)
      .post('/pedidos')
      .send({ cooperativaId: 1, items: [{ productoId: 7, cantidad: 10 }] });

    expect(res.status).toBe(201);
    expect(res.body.estado).toBe('recibido');
    expect(res.body.total).toBe(90000); // 10 unidades → 10 % descuento mayorista
    expect(repoPedidos.obtenerProducto(7)?.stock).toBe(2);
    expect(repoPedidos.listarPedidos()).toHaveLength(1);
  });

  it.each([
    ['sin productos', { cooperativaId: 1, items: [] }, 'El pedido no tiene productos'],
    [
      'cantidad cero',
      { cooperativaId: 1, items: [{ productoId: 7, cantidad: 0 }] },
      'Cantidad inválida',
    ],
    [
      'cantidad negativa',
      { cooperativaId: 1, items: [{ productoId: 7, cantidad: -2 }] },
      'Cantidad inválida',
    ],
    [
      'cantidad decimal',
      { cooperativaId: 1, items: [{ productoId: 7, cantidad: 2.5 }] },
      'Cantidad inválida',
    ],
    [
      'cooperativaId inválido',
      { cooperativaId: 0, items: [{ productoId: 7, cantidad: 1 }] },
      'cooperativaId inválido',
    ],
  ])('devuelve 400 cuando %s', async (_caso, payload, mensajeEsperado) => {
    const { app, repoPedidos } = crearAppPedidos([
      { id: 7, cooperativaId: 1, nombre: 'Poncho de llama', precio: 10000, stock: 5 },
    ]);

    const res = await request(app).post('/pedidos').send(payload);

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: mensajeEsperado });
    expect(repoPedidos.obtenerProducto(7)?.stock).toBe(5);
    expect(repoPedidos.listarPedidos()).toHaveLength(0);
  });

  it('rechaza con 409 un pedido que supera el stock sin descontar ningún producto', async () => {
    const { app, repoPedidos } = crearAppPedidos([
      { id: 7, cooperativaId: 1, nombre: 'Poncho de llama', precio: 45000, stock: 5 },
      { id: 8, cooperativaId: 1, nombre: 'Quinua 1 kg', precio: 6500, stock: 1 },
    ]);

    const res = await request(app)
      .post('/pedidos')
      .send({
        cooperativaId: 1,
        items: [
          { productoId: 7, cantidad: 2 },
          { productoId: 8, cantidad: 2 },
        ],
      });

    expect(res.status).toBe(409);
    expect(res.body).toEqual({ error: 'Sin stock suficiente' });
    // Atomicidad: el primer producto tampoco debe haberse descontado
    expect(repoPedidos.obtenerProducto(7)?.stock).toBe(5);
    expect(repoPedidos.obtenerProducto(8)?.stock).toBe(1);
    expect(repoPedidos.listarPedidos()).toHaveLength(0);
  });
});

describe('PATCH /pedidos/:id/estado', () => {
  const pedidoInicial: PedidoGuardado = {
    id: 1,
    cooperativaId: 1,
    estado: 'recibido',
    items: [
      {
        productoId: 7,
        nombreProducto: 'Poncho de llama',
        cantidad: 1,
        precioUnitario: 45000,
        descuentoAplicado: 0,
      },
    ],
    total: 45000,
    creadoEn: '2026-12-01T10:00:00.000Z',
    actualizadoEn: '2026-12-01T10:00:00.000Z',
  };

  it('avanza el estado en orden válido recibido -> preparado -> entregado', async () => {
    const { app } = crearAppPedidos([], [pedidoInicial]);

    const paso1 = await request(app)
      .patch('/pedidos/1/estado')
      .set('x-cooperativa-id', '1')
      .send({ estado: 'preparado' });

    expect(paso1.status).toBe(200);
    expect(paso1.body.estado).toBe('preparado');

    const paso2 = await request(app)
      .patch('/pedidos/1/estado')
      .set('x-cooperativa-id', '1')
      .send({ estado: 'entregado' });

    expect(paso2.status).toBe(200);
    expect(paso2.body.estado).toBe('entregado');
  });

  it('rechaza con 400 un salto de estado recibido -> entregado', async () => {
    const { app } = crearAppPedidos([], [pedidoInicial]);

    const res = await request(app)
      .patch('/pedidos/1/estado')
      .set('x-cooperativa-id', '1')
      .send({ estado: 'entregado' });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'Transición de estado inválida' });
  });

  it('devuelve 404 cuando el pedido no existe', async () => {
    const { app } = crearAppPedidos([], []);

    const res = await request(app)
      .patch('/pedidos/999/estado')
      .set('x-cooperativa-id', '1')
      .send({ estado: 'preparado' });

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'Pedido no encontrado' });
  });

  it('devuelve 401 si falta la cabecera de cooperativa autenticada', async () => {
    const { app } = crearAppPedidos([], [pedidoInicial]);

    const res = await request(app)
      .patch('/pedidos/1/estado')
      .send({ estado: 'preparado' });

    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: 'Cooperativa no autenticada' });
  });

  it('OWASP A01: rechaza con 404 si una cooperativa intenta modificar un pedido de otra cooperativa', async () => {
    const { app, repoPedidos } = crearAppPedidos([], [pedidoInicial]);

    const res = await request(app)
      .patch('/pedidos/1/estado')
      .set('x-cooperativa-id', '2')
      .send({ estado: 'preparado' });

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'Pedido no encontrado' });
    expect(repoPedidos.obtenerPedido(1)?.estado).toBe('recibido');
  });
});
