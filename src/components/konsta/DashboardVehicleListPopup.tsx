import React from 'react';
import { Sheet } from 'konsta/react';

import { SlideUpSheetHeader } from '../mobile/SlideUpSheetHeader';

import SearchBar from '../SearchBar';
import VehicleList from '../VehicleList';
import { useI18n } from '../../i18n/I18nProvider';
import type { ParkingSpot, Vehicle } from '../../types';
import { KONSTA_SHEET_COLORS } from './konstaMaterialColors';

type DashboardVehicleListPopupProps = {
  open: boolean;
  onClose: () => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  vehicles: Vehicle[];
  spots: ParkingSpot[];
  onVehicleClick: (spotId: string) => void;
};

/** Bottom sheet — Konsta `Sheet` (not centered `Popup`, which breaks with full-screen overrides). */
export function DashboardVehicleListPopup({
  open,
  onClose,
  searchQuery,
  onSearchChange,
  vehicles,
  spots,
  onVehicleClick,
}: DashboardVehicleListPopupProps) {
  const { t } = useI18n();

  return (
    <Sheet
      opened={open}
      onBackdropClick={onClose}
      className="!z-[100] flex max-h-[min(82dvh,32rem)] w-full flex-col overflow-hidden pb-safe text-primary"
      colors={KONSTA_SHEET_COLORS}
    >
      <SlideUpSheetHeader title={t('dashboard.vehicleList')} onClose={onClose} />
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <div className="shrink-0 border-b border-weak px-4 py-3">
          <SearchBar variant="material" value={searchQuery} onChange={onSearchChange} />
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-2">
          <VehicleList vehicles={vehicles} spots={spots} onVehicleClick={onVehicleClick} />
        </div>
      </div>
    </Sheet>
  );
}