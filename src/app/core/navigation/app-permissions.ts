/**
 * Códigos de permiso alineados con `session.permisos[].codigo` del backend.
 * Usar en `Route.data` y en la definición del menú fallback (no repetir strings en plantillas).
 */
export const AppPermission = {
  RESERVA_VIEW: 'RESERVA_VIEW',
  HA_VIEW: 'HA_VIEW',
} as const;

export type AppPermissionCode = (typeof AppPermission)[keyof typeof AppPermission];
