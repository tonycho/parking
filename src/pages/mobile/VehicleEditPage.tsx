import React, { useMemo } from 'react';
import { neutralSecondaryButtonLargeClassName } from '../../components/form/formFieldStyles';
import { useNavigate, useParams } from 'react-router-dom';

import VehicleForm from '../../components/VehicleForm';
import { KonstaTaskNavbar } from '../../components/konsta/KonstaTaskNavbar';
import { KonstaTaskPage } from '../../components/konsta/KonstaTaskPage';
import { useParking } from '../../hooks/useParking';
import { useI18n } from '../../i18n/I18nProvider';

const emptySpot = {
  id: '',
  label: '—',
  status: 'available' as const,
  position: { x: 0, y: 0 },
  size: { width: 0, height: 0 },
  priority: 1,
  order: 0,
};

export function VehicleEditPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const { licensePlate: plateParam } = useParams<{ licensePlate: string }>();
  const licensePlate = plateParam ? decodeURIComponent(plateParam) : '';
  const { knownVehicles, updateVehicle } = useParking();

  const vehicle = useMemo(
    () => knownVehicles.find((v) => v.licensePlate === licensePlate),
    [knownVehicles, licensePlate],
  );

  if (!vehicle) {
    return (
      <div className="flex h-full flex-col items-center justify-center p-6 text-secondary">
        <p className="text-sm">{t('vehiclesPage.notFound')}</p>
        <button
          type="button"
          className={`mt-4 ${neutralSecondaryButtonLargeClassName}`}
          onClick={() => navigate('/vehicles')}
        >
          {t('nav.vehicles')}
        </button>
      </div>
    );
  }

  return (
    <KonstaTaskPage>
      <KonstaTaskNavbar title={t('vehicleForm.editTitle')} onBack={() => navigate(-1)} />
      <VehicleForm
          variant="mobile"
          showChrome={false}
          pinActionsToFooter
          spot={emptySpot}
          existingVehicle={{
            id: '',
            ...vehicle,
            parkingSpotId: '',
            timeParked: new Date().toISOString(),
          }}
          knownVehicles={knownVehicles}
          onCancel={() => navigate(-1)}
          onSave={async (vehicleData) => {
            await updateVehicle(vehicleData, '');
            navigate('/vehicles', { replace: true });
          }}
        />
    </KonstaTaskPage>
  );
}