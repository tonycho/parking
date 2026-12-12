/** Display vehicle color names stored in English in the database. */
export function translateColorName(
  t: (key: string) => string,
  colorName: string | undefined | null,
): string {
  if (!colorName) return '';
  const key = `colors.${colorName}`;
  const translated = t(key);
  return translated === key ? colorName : translated;
}