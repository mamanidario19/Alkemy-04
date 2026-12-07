import express, { type Express } from 'express';
import {
  manejadorErrores,
  rutaNoEncontrada,
} from './middlewares/manejadorErrores.js';
import { crearRutasProductos } from './productos/productos.rutas.js';
import type { ClienteSql } from './types.js';

/**
 * Crea la aplicación Express con el cliente SQL inyectado, lista para producción y Supertest.
 * Monta las rutas tanto en `/api/productos` como en `/productos`.
 */
export function crearApp(db: ClienteSql): Express {
  const app = express();
  const rutasProductos = crearRutasProductos(db);

  app.use(express.json());
  app.use('/api', rutasProductos);
  app.use('/', rutasProductos);

  app.use(rutaNoEncontrada);
  app.use(manejadorErrores);

  return app;
}
