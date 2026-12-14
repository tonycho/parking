import React from 'react';
import { Check } from 'lucide-react';

import { useI18n } from '../../i18n/I18nProvider';
import { BottomSheet } from '../BottomSheet';

export type MobileSortOption<K extends string> = {
  key: K;
  label: string;
};

type MobileSortSheetProps<K extends string> = {
  open: boolean;
  onClose: () => void;
  title: string;
  options: MobileSortOption<K>[];
  sortKey: K;
  direction: 'asc' | 'desc';
  onChange: (key: K, direction: 'asc' | 'desc') => void;
};

export function MobileSortSheet<K extends string>({
  open,
  onClose,
  title,
  options,
  sortKey,
  direction,
  onChange,
}: MobileSortSheetProps<K>) {
  const { t } = useI18n();

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={title}
      maxHeightClass="max-h-[min(70dvh,24rem)]"
      embedBodyScroll
    >
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <ul className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2">
          {options.map((opt) => {
            const active = opt.key === sortKey;
            return (
              <li key={opt.key} className="border-b border-weak last:border-b-0">
                <button
                  type="button"
                  className="flex min-h-12 w-full items-center justify-between px-4 text-left text-base text-primary active:bg-tertiary"
                  onClick={() => {
                    onChange(opt.key, direction);
                    onClose();
                  }}
                >
                  <span className={active ? 'font-semibold text-primary' : ''}>{opt.label}</span>
                  {active ? <Check className="h-5 w-5 text-primary" aria-hidden /> : null}
                </button>
              </li>
            );
          })}
        </ul>
        <div className="flex shrink-0 gap-2 border-t border-weak bg-primary px-4 py-3">
          <button
            type="button"
            className={`min-h-11 flex-1 rounded-xs border text-base font-medium ${
              direction === 'asc'
                ? 'border-strong bg-tertiary font-medium text-primary'
                : 'border-weak bg-primary text-primary'
            }`}
            onClick={() => onChange(sortKey, 'asc')}
          >
            {t('sort.az')}
          </button>
          <button
            type="button"
            className={`min-h-11 flex-1 rounded-xs border text-base font-medium ${
              direction === 'desc'
                ? 'border-strong bg-tertiary font-medium text-primary'
                : 'border-weak bg-primary text-primary'
            }`}
            onClick={() => onChange(sortKey, 'desc')}
          >
            {t('sort.za')}
          </button>
        </div>
      </div>
    </BottomSheet>
  );
}