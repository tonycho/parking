/** Full-screen mobile flows: hide tab bar and use stack navigation. */
const MOBILE_TASK_PREFIXES = [
  '/violations/new',
  '/violations/history/',
  '/vehicles/new',
  '/vehicles/edit/',
  '/vehicles/park/',
  '/spot/',
] as const;

export function isMobileTaskRoute(pathname: string): boolean {
  return MOBILE_TASK_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}