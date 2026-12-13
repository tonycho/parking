import React, { useMemo } from 'react';
import { Segmented, SegmentedButton } from 'konsta/react';

import { useI18n } from '../i18n/I18nProvider';
import { getParkingLotDisplayLabel } from '../i18n/lotLabel';
import type { ParkingLot } from '../types';

/** Konsta Material segmented track + neutral highlight (not brand primary). */
export const neutralSegmentedColors = {
  strongBgMaterial: 'bg-[var(--color-tertiary)] dark:bg-[var(--color-tertiary)]',
  strongHighlightBgMaterial:
    'bg-[var(--color-primary-bg)] dark:bg-[var(--color-primary-bg)] shadow-none',
  borderMaterial: 'border-[var(--color-border-weak)] dark:border-[var(--color-border-weak)]',
  divideMaterial: 'divide-[var(--color-border-weak)] dark:divide-[var(--color-border-weak)]',
} as const;

type ParkingLotTabsProps = {
  lots: ParkingLot[];
  value: string;
  onChange: (lotId: string) => void;
  className?: string;
};

export function ParkingLotTabs({ lots, value, onChange, className = '' }: ParkingLotTabsProps) {
  const { t } = useI18n();

  const options = useMemo(
    () =>
      lots.map((lot) => ({
        value: lot.id,
        label: getParkingLotDisplayLabel(lot, t),
      })),
    [lots, t],
  );

  if (lots.length <= 1) {
    return null;
  }

  return (
    <Segmented
      strong
      rounded
      className={`parksmart-lot-segmented w-full ${className}`}
      colors={neutralSegmentedColors}
      aria-label={t('a11y.parkingLotTabs')}
    >
      {options.map((option) => (
        <SegmentedButton
          key={option.value}
          active={option.value === value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </SegmentedButton>
      ))}
    </Segmented>
  );
}