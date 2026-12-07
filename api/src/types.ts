/**
 * Producto expuesto por GET /productos con únicamente las columnas que consume el frontend.
 */
export interface ProductoCatalogo {
  id: number;
  nombre: string;
  precio: number;
  stock: number;
  categoria: string;
}

/**
 * Formato estándar de respuesta de error HTTP según AGENTS.md.
 */
export interface ErrorRespuesta {
  error: string;
}

/**
 * Resultado genérico de una consulta SQL parametrizada (compatible con node-postgres).
 */
export interface ResultadoConsulta<TFila> {
  rows: TFila[];
}

/**
 * Contrato mínimo de acceso SQL parametrizado inyectable para producción (pg) y pruebas.
 */
export interface ClienteSql {
  query<TFila>(
    textoSql: string,
    parametros: readonly unknown[],
  ): Promise<ResultadoConsulta<TFila>>;
}
