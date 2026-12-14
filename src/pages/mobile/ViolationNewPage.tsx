import React from 'react';
import { useNavigate } from 'react-router-dom';

import ViolationRecordForm from '../../components/ViolationRecordForm';
import { KonstaTaskNavbar } from '../../components/konsta/KonstaTaskNavbar';
import { KonstaTaskPage } from '../../components/konsta/KonstaTaskPage';
import { MobileStickyFooter } from '../../components/mobile/MobileStickyFooter';
import {
  slideUpActionButtonClassName,
  slideUpSecondaryActionButtonClassName,
} from '../../components/form/formFieldStyles';
import { useParking } from '../../hooks/useParking';
import { useViolations } from '../../hooks/useViolations';
import { useI18n } from '../../i18n/I18nProvider';

const FORM_ID = 'violation-record-form';

export function ViolationNewPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const { knownVehicles, parkingLot } = useParking();
  const { violations, recordViolation } = useViolations(parkingLot?.id || null);

  const handleSubmit = async (data: {
    licensePlate: string;
    make?: string;
    model?: string;
    color?: string;
    notes?: string;
  }) => {
    if (!parkingLot?.id) return;
    await recordViolation({
      ...data,
      parkingLotId: parkingLot.id,
    });
    navigate('/violations', { replace: true });
  };

  return (
    <KonstaTaskPage>
      <KonstaTaskNavbar
        title={t('violationForm.title')}
        subtitle={t('violationForm.subtitle')}
        onBack={() => navigate(-1)}
      />
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pt-2">
        <ViolationRecordForm
          variant="mobile"
          formId={FORM_ID}
          showActions={false}
          knownVehicles={knownVehicles}
          violations={violations}
          onCancel={() => navigate(-1)}
          onSubmit={handleSubmit}
        />
      </div>
      <MobileStickyFooter>
        <div className="flex flex-col gap-2">
          <button
            type="submit"
            form={FORM_ID}
            className={`w-full ${slideUpActionButtonClassName}`}
          >
            {t('violationForm.record')}
          </button>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className={`w-full ${slideUpSecondaryActionButtonClassName}`}
          >
            {t('common.cancel')}
          </button>
        </div>
      </MobileStickyFooter>
    </KonstaTaskPage>
  );
}