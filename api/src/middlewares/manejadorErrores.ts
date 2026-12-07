import type { NextFunction, Request, Response } from 'express';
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
 * Middleware centralizado de errores internos.
 * Registra el detalle en el log del servidor y nunca expone stack ni mensajes de base de datos al cliente.
 */
export function manejadorErrores(
  err: unknown,
  _req: Request,
  res: Response<ErrorRespuesta>,
  _next: NextFunction,
): void {
  console.error('[feria-andina-api] Error interno:', err);
  res.status(500).json({ error: 'Error interno del servidor' });
}
