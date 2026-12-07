import express, { type Express } from 'express';
import {
  manejadorErrores,
  rutaNoEncontrada,
} from './middlewares/manejadorErrores.js';
import { RepositorioPedidosMemoria } from './pedidos/pedidos.repositorio.js';
import { crearRutasPedidos } from './pedidos/pedidos.rutas.js';
import { crearRutasProductos } from './productos/productos.rutas.js';
import type { ClienteSql } from './types.js';

/**
 * Crea la aplicación Express con las rutas de productos y pedidos montadas
 * tanto en `/api` como en la raíz `/` para compatibilidad con frontend y Supertest.
 */
export function crearApp(
  db: ClienteSql,
  repoPedidos: RepositorioPedidosMemoria = new RepositorioPedidosMemoria(),
): Express {
  const app = express();
  const rutasProductos = crearRutasProductos(db);
  const rutasPedidos = crearRutasPedidos(repoPedidos);

  app.use(express.json());
  app.use('/api', rutasProductos);
  app.use('/api', rutasPedidos);
  app.use('/', rutasProductos);
  app.use('/', rutasPedidos);

  app.use(rutaNoEncontrada);
  app.use(manejadorErrores);

  return app;
}
