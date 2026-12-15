import React from 'react';

import { useI18n } from '../i18n/I18nProvider';
import { BottomSheet } from './BottomSheet';
import {
  slideUpActionButtonClassName,
  slideUpDestructiveActionButtonClassName,
  slideUpSecondaryActionButtonClassName,
} from './form/formFieldStyles';

type ConfirmSheetProps = {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  body: React.ReactNode;
  /** Defaults to `common.delete`. */
  confirmLabel?: string;
  /** Outlined danger confirm (default) vs primary CTA. */
  destructive?: boolean;
};

/** The one confirmation pattern: slide-up sheet (centered dialog on desktop), confirm then cancel. */
export function ConfirmSheet({
  open,
  onClose,
  onConfirm,
  title,
  body,
  confirmLabel,
  destructive = true,
}: ConfirmSheetProps) {
  const { t } = useI18n();
  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={title}
      showCloseButton={false}
      maxHeightClass="max-h-[min(50dvh,22rem)]"
    >
      <div className="space-y-6 p-4">
        <p className="text-sm leading-relaxed text-secondary">{body}</p>
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={onConfirm}
            className={`w-full ${
              destructive ? slideUpDestructiveActionButtonClassName : slideUpActionButtonClassName
            }`}
          >
            {confirmLabel ?? t('common.delete')}
          </button>
          <button
            type="button"
            onClick={onClose}
            className={`w-full ${slideUpSecondaryActionButtonClassName}`}
          >
            {t('common.cancel')}
          </button>
        </div>
      </div>
    </BottomSheet>
  );
}
