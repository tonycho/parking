import React, { useMemo } from 'react';
import { neutralSecondaryButtonLargeClassName } from '../../components/form/formFieldStyles';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';

import VehicleForm from '../../components/VehicleForm';
import { KonstaTaskNavbar } from '../../components/konsta/KonstaTaskNavbar';
import { KonstaTaskPage } from '../../components/konsta/KonstaTaskPage';
import { useParking } from '../../hooks/useParking';
import { useI18n } from '../../i18n/I18nProvider';

export function SpotVehiclePage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const { spotId } = useParams<{ spotId: string }>();
  const [searchParams] = useSearchParams();
  const lotId = searchParams.get('lot');
  const {
    parkingLots,
    updateVehicle,
    removeVehicle,
    getVehicleBySpotId,
    knownVehicles,
  } = useParking();

  const { spot, backPath } = useMemo(() => {
    const lot = parkingLots.find((l) => l.id === lotId) ?? parkingLots[0];
    const found = lot?.spots.find((s) => s.id === spotId);
    return {
      spot: found,
      backPath: lotId ? `/?lot=${lotId}` : '/',
    };
  }, [lotId, parkingLots, spotId]);

  if (!spot) {
    return (
      <div className="flex h-full flex-col items-center justify-center p-6 text-secondary">
        <p className="text-sm">{t('dashboard.spotNotFound')}</p>
        <button
          type="button"
          className={`mt-4 ${neutralSecondaryButtonLargeClassName}`}
          onClick={() => navigate('/')}
        >
          {t('nav.map')}
        </button>
      </div>
    );
  }

  const existingVehicle = getVehicleBySpotId(spot.id);

  return (
    <KonstaTaskPage>
      <KonstaTaskNavbar
        title={t('vehicleForm.spot', { label: spot.label })}
        onBack={() => navigate(backPath)}
      />
      <VehicleForm
          variant="mobile"
          showChrome={false}
          pinActionsToFooter
          spot={spot}
          existingVehicle={existingVehicle}
          knownVehicles={knownVehicles}
          onCancel={() => navigate(backPath)}
          onSave={(data, id) => {
            updateVehicle(data, id);
            navigate(backPath);
          }}
          onRemove={(id) => {
            removeVehicle(id);
            navigate(backPath);
          }}
        />
    </KonstaTaskPage>
  );
}