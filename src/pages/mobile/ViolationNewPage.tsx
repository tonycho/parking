import React from 'react';
import { useNavigate } from 'react-router-dom';

import ViolationRecordForm from '../../components/ViolationRecordForm';
import { MobileNavBar } from '../../components/mobile/MobileNavBar';
import { MobileStickyFooter } from '../../components/mobile/MobileStickyFooter';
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
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-secondary">
      <MobileNavBar title={t('violationForm.title')} onBack={() => navigate(-1)} />
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <p className="px-4 pt-4 pb-3 text-sm text-secondary">{t('violationForm.subtitle')}</p>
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
            className="min-h-11 w-full rounded-sm bg-red-600 text-base font-semibold text-white active:bg-red-700"
          >
            {t('violationForm.record')}
          </button>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="min-h-11 w-full rounded-sm text-base font-medium text-secondary"
          >
            {t('common.cancel')}
          </button>
        </div>
      </MobileStickyFooter>
    </div>
  );
}