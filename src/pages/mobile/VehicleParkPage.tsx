import React, { useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { ParkingSpotPicker } from '../../components/ParkingSpotPicker';
import { MobileNavBar } from '../../components/mobile/MobileNavBar';
import { formatLicensePlate } from '../../lib/formatLicensePlate';
import { useParking } from '../../hooks/useParking';
import { useI18n } from '../../i18n/I18nProvider';

export function VehicleParkPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const { licensePlate: plateParam } = useParams<{ licensePlate: string }>();
  const licensePlate = plateParam ? decodeURIComponent(plateParam) : '';
  const { knownVehicles, parkingLot, vehicles, updateVehicle } = useParking();

  const vehicle = useMemo(
    () => knownVehicles.find((v) => v.licensePlate === licensePlate),
    [knownVehicles, licensePlate],
  );

  const spots = useMemo(
    () => [...parkingLot.spots].sort((a, b) => a.order - b.order),
    [parkingLot.spots],
  );

  const getVehicleBySpotId = (spotId: string) => vehicles.find((v) => v.parkingSpotId === spotId);

  if (!vehicle) {
    return (
      <div className="flex h-full flex-col items-center justify-center p-6 text-secondary">
        <p className="text-sm">{t('vehiclesPage.notFound')}</p>
        <button
          type="button"
          className="mt-4 min-h-11 rounded-sm bg-accent px-4 text-inverse"
          onClick={() => navigate('/vehicles')}
        >
          {t('nav.vehicles')}
        </button>
      </div>
    );
  }

  const handleSelect = async (spotId: string) => {
    const parkedVehicle = vehicles.find((v) => v.licensePlate === vehicle.licensePlate);
    const vehicleData = {
      ...vehicle,
      ...(parkedVehicle && { id: parkedVehicle.id }),
      parkingSpotId: spotId,
      timeParked: new Date().toISOString(),
    };
    await updateVehicle(vehicleData, spotId);
    navigate('/vehicles', { replace: true });
  };

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-secondary">
      <MobileNavBar title={t('vehiclesPage.selectSpotTitle')} onBack={() => navigate(-1)} />
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4">
        <p className="mb-4 text-sm text-secondary">
          {t('vehiclesPage.selectSpotVehicle', {
            make: vehicle.make,
            model: vehicle.model,
            plate: formatLicensePlate(vehicle.licensePlate),
          })}
        </p>
        <ParkingSpotPicker
          spots={spots}
          selectedLicensePlate={vehicle.licensePlate}
          getVehicleBySpotId={getVehicleBySpotId}
          onSelectSpot={(id) => void handleSelect(id)}
        />
      </div>
    </div>
  );
}