import { Router, type NextFunction, type Request, type Response } from 'express';
import type { ErrorRespuesta } from '../types.js';
import type {
  EstadoPedido,
  ItemPedidoEntrada,
  PedidoGuardado,
  RepositorioPedidosMemoria,
} from './pedidos.repositorio.js';
import {
  cambiarEstadoPedido,
  crearPedido,
} from './pedidos.servicio.js';

const ESTADOS_PERMITIDOS: ReadonlySet<string> = new Set([
  'recibido',
  'preparado',
  'entregado',
]);

function esEnteroPositivo(valor: unknown): valor is number {
  return typeof valor === 'number' && Number.isInteger(valor) && valor > 0;
}

function parsearIdPositivo(valor: unknown): number | null {
  if (typeof valor !== 'string' || !/^\d+$/.test(valor.trim())) {
    return null;
  }
  const numero = Number(valor.trim());
  return Number.isSafeInteger(numero) && numero > 0 ? numero : null;
}

/**
 * Rutas del recurso /pedidos:
 * - POST /pedidos: arma y confirma un pedido validando datos (400) y stock (409).
 * - PATCH /pedidos/:id/estado: avanza el estado del pedido en orden estricto.
 */
export function crearRutasPedidos(repo: RepositorioPedidosMemoria): Router {
  const router = Router();

  router.post(
    '/pedidos',
    (req: Request, res: Response<PedidoGuardado | ErrorRespuesta>, next: NextFunction) => {
      const cuerpo = req.body as Record<string, unknown> | null;
      if (!cuerpo || typeof cuerpo !== 'object') {
        res.status(400).json({ error: 'Cuerpo de pedido inválido' });
        return;
      }

      const cooperativaId = cuerpo.cooperativaId;
      const itemsCrudos = cuerpo.items;

      if (!esEnteroPositivo(cooperativaId)) {
        res.status(400).json({ error: 'cooperativaId inválido' });
        return;
      }

      if (!Array.isArray(itemsCrudos) || itemsCrudos.length === 0) {
        res.status(400).json({ error: 'El pedido no tiene productos' });
        return;
      }

      const items: ItemPedidoEntrada[] = [];
      for (const elemento of itemsCrudos) {
        if (!elemento || typeof elemento !== 'object') {
          res.status(400).json({ error: 'Ítem de pedido inválido' });
          return;
        }
        const registro = elemento as Record<string, unknown>;
        if (!esEnteroPositivo(registro.productoId)) {
          res.status(400).json({ error: 'productoId inválido' });
          return;
        }
        if (!esEnteroPositivo(registro.cantidad)) {
          res.status(400).json({ error: 'Cantidad inválida' });
          return;
        }
        items.push({
          productoId: registro.productoId,
          cantidad: registro.cantidad,
        });
      }

      try {
        const pedido = crearPedido(repo, { cooperativaId, items });
        res.status(201).json(pedido);
      } catch (error) {
        next(error);
      }
    },
  );

  router.patch(
    '/pedidos/:id/estado',
    (req: Request, res: Response<PedidoGuardado | ErrorRespuesta>, next: NextFunction) => {
      const cooperativaHeader = parsearIdPositivo(req.header('x-cooperativa-id'));
      if (cooperativaHeader === null) {
        res.status(401).json({ error: 'Cooperativa no autenticada' });
        return;
      }

      const pedidoId = parsearIdPositivo(req.params.id);
      if (pedidoId === null) {
        res.status(400).json({ error: 'id de pedido inválido' });
        return;
      }

      const cuerpo = req.body as Record<string, unknown> | null;
      const estado = cuerpo?.estado;
      if (typeof estado !== 'string' || !ESTADOS_PERMITIDOS.has(estado)) {
        res.status(400).json({ error: 'Estado inválido' });
        return;
      }

      try {
        const actualizado = cambiarEstadoPedido(
          repo,
          pedidoId,
          estado as EstadoPedido,
          cooperativaHeader,
        );
        res.status(200).json(actualizado);
      } catch (error) {
        next(error);
      }
    },
  );

  return router;
}
