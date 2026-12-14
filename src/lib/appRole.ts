export type AppRole = 'user' | 'admin';

export function parseAppRole(value: unknown): AppRole {
  return value === 'admin' ? 'admin' : 'user';
}

export function isAppAdmin(role: AppRole | null | undefined): boolean {
  return role === 'admin';
}