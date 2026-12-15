/** Violation-count badge colors — semantic status tokens (none / some / repeat). */
export function getViolationSeverityClass(count: number) {
  if (count === 0) return 'text-success bg-success-weak';
  if (count <= 2) return 'text-warning bg-warning-weak';
  return 'text-danger bg-danger-weak';
}
