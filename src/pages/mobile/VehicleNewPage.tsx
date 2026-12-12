import React from 'react';
import { useNavigate } from 'react-router-dom';

import VehicleForm from '../../components/VehicleForm';
import { MobileNavBar } from '../../components/mobile/MobileNavBar';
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

export function VehicleNewPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const { knownVehicles, updateVehicle } = useParking();

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-secondary">
      <MobileNavBar title={t('vehiclesPage.addVehicle')} onBack={() => navigate(-1)} />
      <VehicleForm
          variant="mobile"
          showChrome={false}
          pinActionsToFooter
          spot={emptySpot}
          knownVehicles={knownVehicles}
          onCancel={() => navigate(-1)}
          onSave={async (vehicleData) => {
            await updateVehicle(vehicleData, '');
            navigate('/vehicles', { replace: true });
          }}
        />
    </div>
  );
}