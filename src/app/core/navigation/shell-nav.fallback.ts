import type { AppPermissionCode } from './app-permissions';

/**
 * Ítem opcional cuando no quieras depender del menú dinámico (p. ej. pruebas locales).
 * Por defecto el array está **vacío**: el lateral solo muestra lo que viene en
 * GET session → `data.menu` desde base de datos.
 */
export interface ShellNavFallbackItem {
  path: string;
  label: string;
  icon: string;
  exact?: boolean;
  requires?: AppPermissionCode;
  placeholder?: boolean;
  badge?: string;
}

/** Sin entradas fijas; el menú real es únicamente el del backend (session). */
export const shellNavFallback: ShellNavFallbackItem[] = [];
