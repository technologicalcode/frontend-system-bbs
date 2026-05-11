/** Cuerpo JSON del endpoint POST .../auth/login */
export interface LoginApiResponse {
  status: boolean;
  message: string;
  data?: {
    access_token: string;
    user: unknown;
  };
}

/* ——— GET /api/auth/session ——— */

export interface SessionUser {
  id_user: number;
  username: string;
  id_bb: number;
}

export interface SessionRole {
  id_rol: number;
  codigo: string;
  nombre: string;
}

export interface SessionPermiso {
  id_permiso: number;
  codigo: string;
  nombre: string;
}

/** Ítem de menú tal como lo envía el backend (árbol con `hijos`). */
export interface SessionMenuApiItem {
  id_menu: number;
  orden: number;
  nombre: string;
  /** p. ej. `@taigaui.calentar` → `assets/taiga-ui/icons/calentar.svg` */
  icono: string;
  path: string;
  id_permiso: number;
  hijos: SessionMenuApiItem[];
}

export interface SessionData {
  user: SessionUser;
  roles: SessionRole[];
  permisos: SessionPermiso[];
  menu: SessionMenuApiItem[];
  /** Si el backend renueva el access en session (opcional). */
  access_token?: string;
}

export interface SessionApiResponse {
  status: boolean;
  message: string;
  data?: SessionData;
}

/** Modelo listo para el sidebar (`<tui-icon [icon]="..." />`). */
export interface SessionMenuItem {
  path: string;
  label: string;
  icon: string;
  exact: boolean;
  disabled: boolean;
  /** Texto secundario (p. ej. “pronto”) si se añade lógica en el mapeo. */
  badge?: string;
}
