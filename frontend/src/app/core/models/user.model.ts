// ── Roles ──────────────────────────────────────────────────
export type UserRole = 'CONDUCTOR' | 'ADMIN';

export interface User {
  id: number;
  email: string;
  full_name: string;
  first_name?: string;
  last_name?: string;
  phone?: string;
  role: UserRole;
  created_at?: string;
}

export interface AuthTokens {
  access: string;
  refresh: string;
  user: User;
}

export interface RegisterPayload {
  email: string;
  first_name: string;
  last_name: string;
  phone?: string;
  role: UserRole;
  password: string;
  password2: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}
