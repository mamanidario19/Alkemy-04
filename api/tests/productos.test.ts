import request from 'supertest';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { crearApp } from '../src/app.js';
import {
  DbProductosMemoria,
  type FilaProductoDb,
} from '../src/data/dbMemoria.js';
import {
  CONSULTA_LISTAR_PRODUCTOS,
  POR_PAGINA,
} from '../src/productos/productos.servicio.js';
import type { ClienteSql } from '../src/types.js';

function crearProductosDePrueba(cantidad: number, cooperativaId: number): FilaProductoDb[] {
  return Array.from({ length: cantidad }, (_, indice) => ({
    id: cooperativaId * 100 + indice + 1,
    cooperativa_id: cooperativaId,
    nombre: `Producto ${String(indice + 1).padStart(2, '0')}`,
    precio: 1000 * (indice + 1),
    stock: indice % 3,
    categoria: 'textil',
    costo_interno: 500,
  }));
}

describe('GET /productos', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('devuelve 200 con productos de la cooperativa y únicamente las 5 columnas del frontend', async () => {
    const db = new DbProductosMemoria([
      {
        id: 1,
        cooperativa_id: 1,
        nombre: 'Poncho de llama',
        precio: 45000,
        stock: 3,
        categoria: 'textil',
        costo_interno: 20000,
      },
      {
        id: 2,
        cooperativa_id: 2,
        nombre: 'Bufanda de otra cooperativa',
        precio: 15000,
        stock: 5,
        categoria: 'textil',
        costo_interno: 7000,
      },
    ]);
    const app = crearApp(db);

    const res = await request(app).get('/productos?cooperativaId=1');

    expect(res.status).toBe(200);
    expect(res.body).toEqual([
      {
        id: 1,
        nombre: 'Poncho de llama',
        precio: 45000,
        stock: 3,
        categoria: 'textil',
      },
    ]);
    expect(res.body[0]).not.toHaveProperty('costo_interno');
    expect(res.body[0]).not.toHaveProperty('cooperativa_id');
  });

  it('usa exclusivamente consultas SQL parametrizadas ($1, $2, $3) y pagina de a 20', async () => {
    const db = new DbProductosMemoria(crearProductosDePrueba(25, 3));
    const app = crearApp(db);

    const pagina1 = await request(app).get('/api/productos?cooperativaId=3');
    const pagina2 = await request(app).get('/api/productos?cooperativaId=3&pagina=2');

    expect(pagina1.status).toBe(200);
    expect(pagina1.body).toHaveLength(POR_PAGINA);
    expect(pagina2.status).toBe(200);
    expect(pagina2.body).toHaveLength(5);

    expect(db.historial[0]).toEqual({
      sql: CONSULTA_LISTAR_PRODUCTOS,
      parametros: [3, 20, 0],
    });
    expect(db.historial[1]).toEqual({
      sql: CONSULTA_LISTAR_PRODUCTOS,
      parametros: [3, 20, 20],
    });
    expect(db.historial[0].sql).toContain('$1');
    expect(db.historial[0].sql).toContain('$2');
    expect(db.historial[0].sql).toContain('$3');
  });

  it('devuelve 200 con [] cuando la cooperativa no tiene productos', async () => {
    const db = new DbProductosMemoria([]);
    const app = crearApp(db);

    const res = await request(app).get('/productos?cooperativaId=99');

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it.each([
    ['sin cooperativaId', '/productos'],
    ['cooperativaId no numérico', '/productos?cooperativaId=abc'],
    ['cooperativaId cero', '/productos?cooperativaId=0'],
    ['cooperativaId negativo', '/productos?cooperativaId=-2'],
    ['cooperativaId decimal', '/productos?cooperativaId=1.5'],
    ['intento de inyección SQL', "/productos?cooperativaId=1' OR '1'='1"],
  ])('devuelve 400 con { error } cuando %s sin tocar la base', async (_caso, ruta) => {
    const db = new DbProductosMemoria([]);
    const app = crearApp(db);

    const res = await request(app).get(ruta);

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'cooperativaId inválido' });
    expect(db.historial).toHaveLength(0);
  });

  it.each([
    ['pagina cero', '/productos?cooperativaId=1&pagina=0'],
    ['pagina negativa', '/productos?cooperativaId=1&pagina=-1'],
    ['pagina decimal', '/productos?cooperativaId=1&pagina=2.5'],
    ['pagina texto', '/productos?cooperativaId=1&pagina=uno'],
  ])('devuelve 400 con { error } cuando %s', async (_caso, ruta) => {
    const db = new DbProductosMemoria([]);
    const app = crearApp(db);

    const res = await request(app).get(ruta);

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'pagina inválida' });
    expect(db.historial).toHaveLength(0);
  });

  it('devuelve 500 genérico sin exponer detalles de PostgreSQL si falla la base', async () => {
    const errorLogSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const dbConFallo: ClienteSql = {
      async query() {
        throw new Error('FATAL: password authentication failed for user postgres');
      },
    };
    const app = crearApp(dbConFallo);

    const res = await request(app).get('/productos?cooperativaId=1');

    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: 'Error interno del servidor' });
    expect(JSON.stringify(res.body)).not.toContain('postgres');
    expect(errorLogSpy).toHaveBeenCalledTimes(1);
  });
});
