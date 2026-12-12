import React, { useMemo } from 'react';
import { useI18n } from '../i18n/I18nProvider';
import { getParkingLotDisplayLabel } from '../i18n/lotLabel';
import type { ParkingLot } from '../types';
import { SlidingSegmentedControl } from './SlidingSegmentedControl';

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
    <SlidingSegmentedControl
      className={className}
      options={options}
      value={value}
      onChange={onChange}
      aria-label={t('a11y.parkingLotTabs')}
    />
  );
}