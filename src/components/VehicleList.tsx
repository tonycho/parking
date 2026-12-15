import React, { useMemo } from 'react';

import { MobileListSection } from './mobile/MobileGroupedList';
import { VehicleListRow } from './vehicles/VehicleListRow';
import { useParkingData } from '../hooks/useParking';
import { useViolations } from '../hooks/useViolations';
import { useI18n } from '../i18n/I18nProvider';
import type { ParkingSpot, Vehicle } from '../types';
import { EmptyState } from './EmptyState';

interface VehicleListProps {
  vehicles: Vehicle[];
  onVehicleClick: (spotId: string) => void;
  spots: ParkingSpot[];
}

const VehicleList: React.FC<VehicleListProps> = ({ vehicles, onVehicleClick, spots }) => {
  const { t } = useI18n();
  const { parkingLot } = useParkingData();
  const { violations } = useViolations(parkingLot?.id || null);

  const spotById = useMemo(() => new Map(spots.map((s) => [s.id, s])), [spots]);

  const sortedVehicles = useMemo(
    () =>
      [...vehicles].sort((a, b) => {
        const spotA = spotById.get(a.parkingSpotId);
        const spotB = spotById.get(b.parkingSpotId);
        if (!spotA && !spotB) return 0;
        if (!spotA) return 1;
        if (!spotB) return -1;
        return spotA.order - spotB.order;
      }),
    [vehicles, spotById],
  );

  const violationCount = (licensePlate: string) =>
    violations.filter((v) => v.licensePlate.toLowerCase() === licensePlate.toLowerCase()).length;

  if (vehicles.length === 0) {
    return <EmptyState className="!py-10" message={t('vehicleList.empty')} />;
  }

  return (
    <MobileListSection dividers>
      {sortedVehicles.map((vehicle) => (
        <VehicleListRow
          key={vehicle.id}
          licensePlate={vehicle.licensePlate}
          make={vehicle.make}
          model={vehicle.model}
          contact={vehicle.contact}
          phoneNumber={vehicle.phoneNumber}
          spotLabel={spotById.get(vehicle.parkingSpotId)?.label}
          violationCount={violationCount(vehicle.licensePlate)}
          onClick={() => onVehicleClick(vehicle.parkingSpotId)}
        />
      ))}
    </MobileListSection>
  );
};

export default VehicleList;
