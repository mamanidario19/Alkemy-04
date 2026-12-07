import { configureStore } from '@reduxjs/toolkit';
import catalogoReducer from './catalogo/catalogoSlice.js';

/**
 * Crea una instancia aislada del store de Redux Toolkit (útil para la app y tests).
 */
export function crearStore() {
  return configureStore({
    reducer: {
      catalogo: catalogoReducer,
    },
  });
}

export const store = crearStore();

export type AppStore = ReturnType<typeof crearStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];
