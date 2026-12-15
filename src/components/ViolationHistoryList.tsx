import { Trash2 } from 'lucide-react';

import { useI18n } from '../i18n/I18nProvider';
import { translateColorName } from '../i18n/translateColor';
import { formatAbsoluteDateTime, formatCardDateTime } from '../lib/formatCardDateTime';
import { Violation } from '../types';
import { iconButtonDestructiveClassName } from './form/formFieldStyles';
import { InlineAlert } from './InlineAlert';
import { MobileListRow, MobileListSection } from './mobile/MobileGroupedList';

type ViolationHistoryListProps = {
  /** Newest first. */
  violations: Violation[];
  onDelete: (id: string) => void;
};

/** Violation history for one plate — same rows on the phone task page and the desktop sheet. */
export function ViolationHistoryList({ violations, onDelete }: ViolationHistoryListProps) {
  const { t, dateLocale } = useI18n();

  return (
    <div className="py-4">
      <InlineAlert
        className="mx-4 mb-4"
        tone="danger"
        title={t('violationsPage.totalViolations', { count: violations.length })}
      />
      <MobileListSection>
        {violations.map((violation, index) => {
          const num = violations.length - index;
          return (
            <MobileListRow
              key={violation.id}
              primary={t('violationsPage.violationNum', { num })}
              secondary={
                <>
                  <span
                    className="block"
                    title={formatAbsoluteDateTime(violation.violationTime, dateLocale)}
                  >
                    {formatCardDateTime(violation.violationTime, dateLocale)}
                  </span>
                  {violation.make || violation.model ? (
                    <span className="block">
                      {violation.make} {violation.model}
                      {violation.color ? ` (${translateColorName(t, violation.color)})` : ''}
                    </span>
                  ) : null}
                  {violation.contact ? <span className="block">{violation.contact}</span> : null}
                  {violation.phoneNumber ? (
                    <span className="block">{violation.phoneNumber}</span>
                  ) : null}
                  {violation.notes ? <span className="block">{violation.notes}</span> : null}
                </>
              }
              meta={
                <button
                  type="button"
                  onClick={() => onDelete(violation.id)}
                  className={iconButtonDestructiveClassName}
                  aria-label={t('a11y.deleteViolation', { num })}
                >
                  <Trash2 className="h-5 w-5" aria-hidden />
                </button>
              }
              showChevron={false}
            />
          );
        })}
      </MobileListSection>
    </div>
  );
}
