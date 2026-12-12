import React from 'react';
import { ArrowDownUp } from 'lucide-react';

import SearchBar from '../SearchBar';
import { useI18n } from '../../i18n/I18nProvider';

type MobileListToolbarProps = {
  searchValue: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder?: string;
  sortLabel: string;
  onSortPress: () => void;
};

export function MobileListToolbar({
  searchValue,
  onSearchChange,
  searchPlaceholder,
  sortLabel,
  onSortPress,
}: MobileListToolbarProps) {
  const { t } = useI18n();

  return (
    <div className="mb-4 shrink-0 space-y-3 max-lg:sticky max-lg:top-0 max-lg:z-20 max-lg:-mx-4 max-lg:bg-secondary/95 max-lg:px-4 max-lg:pb-2 max-lg:pt-1 max-lg:backdrop-blur-md">
      <SearchBar
        value={searchValue}
        onChange={onSearchChange}
        placeholder={searchPlaceholder}
      />
      <button
        type="button"
        onClick={onSortPress}
        className="inline-flex min-h-10 max-w-full items-center gap-2 rounded-xs border border-weak bg-primary px-4 text-sm font-medium text-primary active:bg-hover lg:hidden"
      >
        <ArrowDownUp className="h-4 w-4 shrink-0 text-secondary" aria-hidden />
        <span className="truncate">
          {t('mobile.sortBy', { field: sortLabel })}
        </span>
      </button>
    </div>
  );
}