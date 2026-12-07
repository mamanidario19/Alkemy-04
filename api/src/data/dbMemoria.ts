import type { ClienteSql, ProductoCatalogo, ResultadoConsulta } from '../types.js';

/**
 * Fila completa simulando la tabla `productos` de PostgreSQL, incluyendo columnas internas
 * que NO deben exponerse al frontend (como `cooperativa_id` o `costo_interno`).
 */
export interface FilaProductoDb {
  id: number;
  cooperativa_id: number;
  nombre: string;
  precio: number;
  stock: number;
  categoria: string;
  costo_interno: number;
}

export interface ConsultaRegistrada {
  sql: string;
  parametros: readonly unknown[];
}

/**
 * Adaptador en memoria que ejecuta consultas parametrizadas ($1, $2, $3) sobre `productos`
 * y registra las consultas recibidas para verificar que nunca haya concatenación SQL.
 */
export class DbProductosMemoria implements ClienteSql {
  public readonly historial: ConsultaRegistrada[] = [];
  private readonly filas: readonly FilaProductoDb[];

  constructor(filas: readonly FilaProductoDb[]) {
    this.filas = filas;
  }

  async query<TFila>(
    textoSql: string,
    parametros: readonly unknown[],
  ): Promise<ResultadoConsulta<TFila>> {
    this.historial.push({ sql: textoSql, parametros });

    const [cooperativaId, limite, offset] = parametros;
    if (
      typeof cooperativaId !== 'number' ||
      typeof limite !== 'number' ||
      typeof offset !== 'number'
    ) {
      throw new Error('Parámetros SQL inválidos');
    }

    const filtradas: ProductoCatalogo[] = this.filas
      .filter((fila) => fila.cooperativa_id === cooperativaId)
      .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
      .slice(offset, offset + limite)
      .map(({ id, nombre, precio, stock, categoria }) => ({
        id,
        nombre,
        precio,
        stock,
        categoria,
      }));

    return { rows: filtradas as TFila[] };
  }
}
