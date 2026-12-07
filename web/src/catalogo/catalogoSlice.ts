import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { Producto } from '../types.js';

export type EstadoCarga = 'inicial' | 'cargando' | 'listo' | 'error';

export interface EstadoCatalogo {
  productos: Producto[];
  estado: EstadoCarga;
  error: string | null;
}

export interface ParametrosCargarProductos {
  cooperativaId: number;
  pagina?: number;
}

const estadoInicial: EstadoCatalogo = {
  productos: [],
  estado: 'inicial',
  error: null,
};

/**
 * Thunk asíncrono que obtiene los productos de una cooperativa desde GET /api/productos.
 */
export const cargarProductos = createAsyncThunk<
  Producto[],
  ParametrosCargarProductos,
  { rejectValue: string }
>('catalogo/cargarProductos', async ({ cooperativaId, pagina = 1 }, { rejectWithValue }) => {
  try {
    const res = await fetch(
      `/api/productos?cooperativaId=${encodeURIComponent(String(cooperativaId))}&pagina=${encodeURIComponent(String(pagina))}`,
    );
    if (!res.ok) {
      return rejectWithValue('No se pudo cargar el catálogo');
    }
    return (await res.json()) as Producto[];
  } catch {
    return rejectWithValue('Error de conexión al cargar el catálogo');
  }
});

/**
 * Slice de Redux Toolkit para el estado compartido del catálogo de productos.
 * No almacena datos derivados (como conteos o subtotales).
 */
const catalogoSlice = createSlice({
  name: 'catalogo',
  initialState: estadoInicial,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(cargarProductos.pending, (state) => {
        state.estado = 'cargando';
        state.error = null;
      })
      .addCase(cargarProductos.fulfilled, (state, action) => {
        state.estado = 'listo';
        state.productos = action.payload;
      })
      .addCase(cargarProductos.rejected, (state, action) => {
        state.estado = 'error';
        state.error = action.payload ?? 'No se pudo cargar el catálogo';
      });
  },
});

export default catalogoSlice.reducer;
