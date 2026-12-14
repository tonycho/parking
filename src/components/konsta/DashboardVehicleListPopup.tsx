import React from 'react';

import { BottomSheet } from '../BottomSheet';
import SearchBar from '../SearchBar';
import VehicleList from '../VehicleList';
import { useI18n } from '../../i18n/I18nProvider';
import type { ParkingSpot, Vehicle } from '../../types';

type DashboardVehicleListPopupProps = {
  open: boolean;
  onClose: () => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  vehicles: Vehicle[];
  spots: ParkingSpot[];
  onVehicleClick: (spotId: string) => void;
};

/** Full-height bottom sheet (5% top scrim) — same chrome as edit user. */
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
    <BottomSheet
      open={open}
      onClose={onClose}
      title={t('dashboard.vehicleList')}
      size="full"
      swipeToDismiss
      embedBodyScroll
    >
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <div className="shrink-0 border-b border-weak px-4 py-3">
          <SearchBar variant="material" value={searchQuery} onChange={onSearchChange} />
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-2">
          <VehicleList vehicles={vehicles} spots={spots} onVehicleClick={onVehicleClick} />
        </div>
      </div>
    </BottomSheet>
  );
}