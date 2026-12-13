import React from 'react';

import {
  parkingSpotPickerGreenClass,
  parkingSpotPickerOrangeClass,
} from '../constants/parkingSpotPalette';
import { useI18n } from '../i18n/I18nProvider';
import type { ParkingSpot, Vehicle } from '../types';

type ParkingSpotPickerProps = {
  spots: ParkingSpot[];
  selectedLicensePlate: string;
  getVehicleBySpotId: (spotId: string) => Vehicle | undefined;
  onSelectSpot: (spotId: string) => void;
};

export function ParkingSpotPicker({
  spots,
  selectedLicensePlate,
  getVehicleBySpotId,
  onSelectSpot,
}: ParkingSpotPickerProps) {
  const { t } = useI18n();

  return (
    <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
      {spots.map((spot) => {
        const occupyingVehicle = getVehicleBySpotId(spot.id);
        const isOccupied = spot.status === 'occupied';
        const isCurrentVehicleSpot = occupyingVehicle?.licensePlate === selectedLicensePlate;

        return (
          <button
            type="button"
            key={spot.id}
            onClick={() => !isOccupied && onSelectSpot(spot.id)}
            disabled={isOccupied && !isCurrentVehicleSpot}
            className={`min-h-14 rounded-sm border-2 p-3 text-center text-base font-medium transition-colors ${
              isOccupied
                ? isCurrentVehicleSpot
                  ? 'border-strong bg-tertiary font-medium text-primary'
                  : 'cursor-not-allowed border-danger bg-danger-weak text-danger'
                : spot.priority === 2
                  ? parkingSpotPickerGreenClass
                  : parkingSpotPickerOrangeClass
            }`}
          >
            <p>{spot.label}</p>
            {isOccupied && !isCurrentVehicleSpot ? (
              <p className="mt-1 text-xs font-normal opacity-90">
                {occupyingVehicle?.contact || t('common.occupied')}
              </p>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}