import type { ParkingLot } from '../types';

const TAB_LABEL_KEYS: Record<string, 'lots.bank' | 'lots.school'> = {
  Bank: 'lots.bank',
  School: 'lots.school',
};

/** User-facing lot short name (tab label or full name), with i18n for known tab labels. */
export function getParkingLotDisplayLabel(
  lot: Pick<ParkingLot, 'tabLabel' | 'name'>,
  t: (key: string) => string,
): string {
  const raw = lot.tabLabel?.trim() || lot.name;
  const key = TAB_LABEL_KEYS[raw];
  return key ? t(key) : raw;
}