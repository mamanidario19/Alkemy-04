import type { ClienteSql, ProductoCatalogo } from '../types.js';

/** Cantidad fija de productos por página en el catálogo. */
export const POR_PAGINA = 20;

/**
 * Consulta SQL parametrizada que trae únicamente las 5 columnas consumidas por el frontend.
 */
export const CONSULTA_LISTAR_PRODUCTOS = `SELECT id, nombre, precio, stock, categoria
FROM productos
WHERE cooperativa_id = $1
ORDER BY nombre
LIMIT $2 OFFSET $3`;

/**
 * Lista los productos de una cooperativa paginados de a 20 mediante SQL parametrizado.
 *
 * @param db - Cliente SQL compatible con consultas parametrizadas ($1, $2, $3).
 * @param cooperativaId - Identificador entero positivo de la cooperativa.
 * @param pagina - Número de página (entero mayor o igual a 1).
 * @returns Arreglo de productos de la página solicitada (vacío si no hay registros).
 */
export async function listarProductos(
  db: ClienteSql,
  cooperativaId: number,
  pagina: number,
): Promise<ProductoCatalogo[]> {
  const offset = (pagina - 1) * POR_PAGINA;
  const { rows } = await db.query<ProductoCatalogo>(CONSULTA_LISTAR_PRODUCTOS, [
    cooperativaId,
    POR_PAGINA,
    offset,
  ]);
  return rows;
}
