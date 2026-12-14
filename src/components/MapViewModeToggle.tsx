import React from 'react';
import { Expand, Shrink } from 'lucide-react';

import { chipSelectedClassName, chipUnselectedClassName } from './form/formFieldStyles';
import { useI18n } from '../i18n/I18nProvider';
import type { MapViewMode } from '../hooks/useMapViewMode';

type MapViewModeToggleProps = {
  value: MapViewMode;
  onChange: (mode: MapViewMode) => void;
  className?: string;
};

export function MapViewModeToggle({ value, onChange, className = '' }: MapViewModeToggleProps) {
  const { t } = useI18n();
  const detail = value === 'detail';
  const Icon = detail ? Shrink : Expand;
  const label = t('dashboard.mapViewDetail');

  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={detail}
      title={label}
      onClick={() => onChange(detail ? 'fit' : 'detail')}
      className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xs border transition-colors ${
        detail ? chipSelectedClassName : chipUnselectedClassName
      } ${className}`}
    >
      <Icon className="h-4 w-4" aria-hidden />
    </button>
  );
}
