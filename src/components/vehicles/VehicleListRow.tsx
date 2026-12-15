import React from 'react';
import { AlertTriangle } from 'lucide-react';

import { spotBadgeClassName } from '../form/formFieldStyles';
import { MobileListRow } from '../mobile/MobileGroupedList';
import { useI18n } from '../../i18n/I18nProvider';
import { formatLicensePlate } from '../../lib/formatLicensePlate';
import { formatPhoneDisplay } from '../../lib/formatPhone';
import { getViolationSeverityClass } from '../../lib/violationSeverity';

type VehicleListRowProps = {
  licensePlate: string;
  make: string;
  model: string;
  contact?: string | null;
  phoneNumber?: string | null;
  spotLabel?: string | null;
  violationCount: number;
  onClick: () => void;
  showChevron?: boolean;
};

/** Mobile vehicle row shared by the Vehicles tab and the map's parked-vehicle sheet. */
export function VehicleListRow({
  licensePlate,
  make,
  model,
  contact,
  phoneNumber,
  spotLabel,
  violationCount,
  onClick,
  showChevron = false,
}: VehicleListRowProps) {
  const { t } = useI18n();
  const phone = phoneNumber ? formatPhoneDisplay(phoneNumber) : '';

  return (
    <MobileListRow
      primary={formatLicensePlate(licensePlate)}
      secondary={
        <>
          <span className="block">
            {make} {model}
          </span>
          <span className="flex w-full min-w-0 items-baseline justify-between gap-3">
            <span className="truncate">{contact || t('common.none')}</span>
            {phone ? <span className="shrink-0 tabular-nums">{phone}</span> : null}
          </span>
        </>
      }
      meta={
        violationCount > 0 || spotLabel ? (
          <span className="flex items-center gap-1.5">
            {violationCount > 0 ? (
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${getViolationSeverityClass(violationCount)}`}
              >
                <AlertTriangle className="mr-1 h-3 w-3" aria-hidden />
                {violationCount}
              </span>
            ) : null}
            {spotLabel ? (
              <span className={`${spotBadgeClassName} !max-w-none`}>
                {t('common.spotLabel', { label: spotLabel })}
              </span>
            ) : null}
          </span>
        ) : null
      }
      onClick={onClick}
      showChevron={showChevron}
    />
  );
}
