import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router';

import { ConfirmSheet } from '../../components/ConfirmSheet';
import { KonstaTaskNavbar } from '../../components/konsta/KonstaTaskNavbar';
import { KonstaTaskPage } from '../../components/konsta/KonstaTaskPage';
import { ViolationHistoryList } from '../../components/ViolationHistoryList';
import { useParkingData } from '../../hooks/useParking';
import { useViolations } from '../../hooks/useViolations';
import { useI18n } from '../../i18n/I18nProvider';
import { formatLicensePlate } from '../../lib/formatLicensePlate';

export function ViolationHistoryPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const { licensePlate: plateParam } = useParams<{ licensePlate: string }>();
  const licensePlate = plateParam ? decodeURIComponent(plateParam) : '';
  const { parkingLot } = useParkingData();
  const { violations, deleteViolation } = useViolations(parkingLot?.id || null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const historyViolations = useMemo(
    () =>
      violations
        .filter((v) => v.licensePlate.toLowerCase() === licensePlate.toLowerCase())
        .sort(
          (a, b) =>
            new Date(b.violationTime).getTime() - new Date(a.violationTime).getTime(),
        ),
    [violations, licensePlate],
  );

  const confirmDelete = async () => {
    const id = pendingDeleteId;
    setPendingDeleteId(null);
    if (id) await deleteViolation(id);
  };

  return (
    <KonstaTaskPage>
      <KonstaTaskNavbar
        title={t('violationsPage.historyTitle')}
        subtitle={t('violationsPage.historyPlate', { plate: formatLicensePlate(licensePlate) })}
        onBack={() => navigate(-1)}
      />
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <ViolationHistoryList
          violations={historyViolations}
          onDelete={(id) => setPendingDeleteId(id)}
        />
      </div>
      <ConfirmSheet
        open={pendingDeleteId !== null}
        onClose={() => setPendingDeleteId(null)}
        onConfirm={() => void confirmDelete()}
        title={t('violationsPage.deleteTitle')}
        body={t('violationsPage.deleteConfirm')}
      />
    </KonstaTaskPage>
  );
}
