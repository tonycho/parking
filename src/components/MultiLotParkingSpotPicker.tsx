import React, { useMemo } from 'react';

import { getParkingLotDisplayLabel } from '../i18n/lotLabel';
import { useI18n } from '../i18n/I18nProvider';
import type { ParkingLot, Vehicle } from '../types';
import { ParkingSpotPicker } from './ParkingSpotPicker';

type MultiLotParkingSpotPickerProps = {
  lots: ParkingLot[];
  selectedLicensePlate: string;
  getVehicleBySpotId: (spotId: string) => Vehicle | undefined;
  onSelectSpot: (spotId: string) => void;
};

export function MultiLotParkingSpotPicker({
  lots,
  selectedLicensePlate,
  getVehicleBySpotId,
  onSelectSpot,
}: MultiLotParkingSpotPickerProps) {
  const { t } = useI18n();

  const sections = useMemo(
    () =>
      lots.map((lot) => ({
        lot,
        spots: [...lot.spots].sort((a, b) => a.order - b.order),
      })),
    [lots],
  );

  if (sections.length === 0) {
    return null;
  }

  if (sections.length === 1) {
    return (
      <ParkingSpotPicker
        spots={sections[0].spots}
        selectedLicensePlate={selectedLicensePlate}
        getVehicleBySpotId={getVehicleBySpotId}
        onSelectSpot={onSelectSpot}
      />
    );
  }

  return (
    <div className="space-y-6">
      {sections.map(({ lot, spots }) =>
        spots.length === 0 ? null : (
          <section key={lot.id}>
            <h3 className="mb-2 text-sm font-semibold text-primary">
              {getParkingLotDisplayLabel(lot, t)}
            </h3>
            <ParkingSpotPicker
              spots={spots}
              selectedLicensePlate={selectedLicensePlate}
              getVehicleBySpotId={getVehicleBySpotId}
              onSelectSpot={onSelectSpot}
            />
          </section>
        ),
      )}
    </div>
  );
}