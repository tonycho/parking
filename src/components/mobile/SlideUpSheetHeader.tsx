import React from 'react';

import { useI18n } from '../../i18n/I18nProvider';
import { slideUpSecondaryActionButtonClassName } from '../form/formFieldStyles';

export const slideUpSheetHeaderClassName =
  'flex shrink-0 items-center justify-between gap-3 border-b border-weak px-4 py-3';

type SlideUpSheetHeaderProps = {
  title: string;
  onClose: () => void;
  titleId?: string;
  showClose?: boolean;
  /** Defaults to `common.close`. Use e.g. onboarding skip label. */
  closeLabel?: string;
  className?: string;
};

/** Shared slide-up chrome: title left, neutral Close CTA right. */
export function SlideUpSheetHeader({
  title,
  onClose,
  titleId,
  showClose = true,
  closeLabel,
  className = '',
}: SlideUpSheetHeaderProps) {
  const { t } = useI18n();
  const resolvedCloseLabel = closeLabel ?? t('common.close');

  return (
    <div className={`${slideUpSheetHeaderClassName} ${className}`.trim()}>
      <h2 id={titleId} className="min-w-0 flex-1 text-left text-base font-semibold text-primary">
        {title}
      </h2>
      {showClose ? (
        <button
          type="button"
          className={`shrink-0 ${slideUpSecondaryActionButtonClassName}`}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={onClose}
        >
          {resolvedCloseLabel}
        </button>
      ) : null}
    </div>
  );
}