/** US 10-digit display, e.g. (555) 123-4567 */
export function formatPhoneDisplay(digits: string | null | undefined): string {
  if (!digits) return '-';
  const d = digits.replace(/\D/g, '');
  if (d.length !== 10) return digits;
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
}