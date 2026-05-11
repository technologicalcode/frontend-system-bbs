/**
 * Metadatos opcionales en `Route.data` para {@link permissionGuard}.
 *
 * @example
 * { path: 'reservas', data: { permission: 'RESERVA_VIEW' }, ... }
 * @example
 * { path: 'x', data: { permissions: ['A', 'B'], permissionMode: 'all' }, ... }
 */
export interface PermissionRouteData {
  /** Un solo código de permiso (equivalente a `permissions: [codigo]`). */
  permission?: string;
  /** Lista de códigos; por defecto deben cumplirse todos (`all`). */
  permissions?: string[];
  /** `all` (defecto): todos los códigos. `any`: al menos uno. */
  permissionMode?: 'all' | 'any';
}
