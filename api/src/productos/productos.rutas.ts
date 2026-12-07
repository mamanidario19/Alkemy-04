import { Router, type NextFunction, type Request, type Response } from 'express';
import type { ClienteSql, ErrorRespuesta, ProductoCatalogo } from '../types.js';
import { listarProductos } from './productos.servicio.js';

/**
 * Parsea un parámetro de query asegurando que sea una cadena numérica entera estricta.
 * Rechaza cadenas vacías, espacios, decimales o intentos de inyección como "1 OR 1=1".
 */
function parsearEnteroEstricto(valor: unknown): number | null {
  if (typeof valor !== 'string' || !/^-?\d+$/.test(valor.trim())) {
    return null;
  }

  const numero = Number(valor.trim());
  return Number.isSafeInteger(numero) ? numero : null;
}

/**
 * Crea el router del recurso de productos.
 *
 * Endpoint expuesto:
 * - `GET /productos?cooperativaId=<id>&pagina=<n>`
 *   - `200`: arreglo de productos (`[]` si no hay resultados).
 *   - `400`: `{ error }` cuando `cooperativaId` o `pagina` son inválidos.
 *   - `500`: error genérico gestionado por el middleware centralizado.
 */
export function crearRutasProductos(db: ClienteSql): Router {
  const router = Router();

  router.get(
    '/productos',
    async (
      req: Request,
      res: Response<ProductoCatalogo[] | ErrorRespuesta>,
      next: NextFunction,
    ) => {
      const cooperativaId = parsearEnteroEstricto(req.query.cooperativaId);
      if (cooperativaId === null || cooperativaId <= 0) {
        res.status(400).json({ error: 'cooperativaId inválido' });
        return;
      }

      const paginaCruda = req.query.pagina;
      const pagina =
        paginaCruda === undefined ? 1 : parsearEnteroEstricto(paginaCruda);

      if (pagina === null || pagina < 1) {
        res.status(400).json({ error: 'pagina inválida' });
        return;
      }

      try {
        const productos = await listarProductos(db, cooperativaId, pagina);
        res.status(200).json(productos);
      } catch (error) {
        next(error);
      }
    },
  );

  return router;
}
