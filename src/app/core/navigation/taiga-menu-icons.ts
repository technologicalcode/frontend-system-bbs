/**
 * Referencias de icono para `<tui-icon [icon]="...">`.
 *
 * Formato esperado desde el backend (ej. campo `icono` del menú en session):
 * `@<prefijo>.<ruta.dot.notada>`
 *
 * Ejemplos que resuelve el `TUI_ICON_RESOLVER` de Taiga UI:
 * - `@taigaui.calentar` → `assets/taiga-ui/icons/calentar.svg`
 * - `@tui.layout.dashboard` → `assets/taiga-ui/icons/layout/dashboard.svg`
 *
 * Prefijo (`taigaui`, `tui`, etc.) solo afecta al modo interno de Taiga; el archivo se arma
 * quitando ese primer `@<letras>.` y cambiando el resto de `.` por `/`.
 *
 * SVG: pack en `node_modules/@taiga-ui/icons/src` copiados a `assets/taiga-ui/icons`; iconos propios:
 * mismo path bajo `public/assets/taiga-ui/icons/`.
 */
export const MENU_TAIGA_ICON_DEFAULT = '@tui.circle';
