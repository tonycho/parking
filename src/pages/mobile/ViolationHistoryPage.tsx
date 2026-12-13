import React, { useMemo } from 'react';
import { Trash2 } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';

import { MobileListRow, MobileListSection } from '../../components/mobile/MobileGroupedList';
import { KonstaTaskNavbar } from '../../components/konsta/KonstaTaskNavbar';
import { KonstaTaskPage } from '../../components/konsta/KonstaTaskPage';
import { useParking } from '../../hooks/useParking';
import { useViolations } from '../../hooks/useViolations';
import { useI18n } from '../../i18n/I18nProvider';
import { translateColorName } from '../../i18n/translateColor';
import { formatLicensePlate } from '../../lib/formatLicensePlate';
import {
  formatAbsoluteDateTime,
  formatCardDateTime,
} from '../../lib/formatCardDateTime';

export function ViolationHistoryPage() {
  const { t, dateLocale } = useI18n();
  const navigate = useNavigate();
  const { licensePlate: plateParam } = useParams<{ licensePlate: string }>();
  const licensePlate = plateParam ? decodeURIComponent(plateParam) : '';
  const { parkingLot } = useParking();
  const { violations, deleteViolation } = useViolations(parkingLot?.id || null);

  const formatDateTime = (dateString: string) =>
    formatAbsoluteDateTime(dateString, dateLocale);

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

  const plateLabel = formatLicensePlate(licensePlate);

  const handleDeleteViolation = async (id: string) => {
    if (window.confirm(t('violationsPage.deleteConfirm'))) {
      await deleteViolation(id);
    }
  };

  return (
    <KonstaTaskPage>
      <KonstaTaskNavbar title={t('violationsPage.historyTitle')} onBack={() => navigate(-1)} />
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-0 py-4">
        <p className="mb-4 px-4 text-sm text-secondary">
          {t('violationsPage.historyPlate', { plate: plateLabel })}
        </p>
        <div className="mx-4 mb-5 rounded-sm border border-red-200 bg-red-50 p-3 dark:border-red-800 dark:bg-red-900/20">
          <p className="text-sm font-medium text-red-800 dark:text-red-300">
            {t('violationsPage.totalViolations', { count: historyViolations.length })}
          </p>
        </div>

        <MobileListSection>
          {historyViolations.map((violation, index) => (
            <MobileListRow
              key={violation.id}
              primary={t('violationsPage.violationNum', {
                num: historyViolations.length - index,
              })}
              secondary={
                <>
                  <span
                    className="block"
                    title={formatDateTime(violation.violationTime)}
                  >
                    {formatCardDateTime(violation.violationTime, dateLocale)}
                  </span>
                  {(violation.make || violation.model) && (
                    <span className="block">
                      {violation.make} {violation.model}
                      {violation.color
                        ? ` (${translateColorName(t, violation.color)})`
                        : ''}
                    </span>
                  )}
                  {violation.notes ? (
                    <span className="block text-secondary">{violation.notes}</span>
                  ) : null}
                </>
              }
              meta={
                <button
                  type="button"
                  onClick={() => void handleDeleteViolation(violation.id)}
                  className="flex min-h-11 min-w-11 items-center justify-center rounded-xs text-danger"
                  aria-label={t('a11y.deleteViolation', {
                    num: historyViolations.length - index,
                  })}
                >
                  <Trash2 className="h-5 w-5" />
                </button>
              }
              showChevron={false}
            />
          ))}
        </MobileListSection>
      </div>
    </KonstaTaskPage>
  );
}