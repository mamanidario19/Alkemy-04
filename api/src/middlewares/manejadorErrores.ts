import type { NextFunction, Request, Response } from 'express';
import { ErrorDominio } from '../pedidos/pedidos.servicio.js';
import type { ErrorRespuesta } from '../types.js';

/**
 * Responde 404 con formato { error } ante rutas no registradas.
 */
export function rutaNoEncontrada(
  _req: Request,
  res: Response<ErrorRespuesta>,
): void {
  res.status(404).json({ error: 'Recurso no encontrado' });
}

/**
 * Middleware centralizado de errores.
 * Devuelve errores de dominio controlados (4xx) y oculta detalles internos en errores 500.
 */
export function manejadorErrores(
  err: unknown,
  _req: Request,
  res: Response<ErrorRespuesta>,
  _next: NextFunction,
): void {
  if (err instanceof ErrorDominio) {
    res.status(err.status).json({ error: err.message });
    return;
  }

  console.error('[feria-andina-api] Error interno:', err);
  res.status(500).json({ error: 'Error interno del servidor' });
}
