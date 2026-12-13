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
    <div className="space-y-2">
      <SearchBar
        variant="material"
        value={searchValue}
        onChange={onSearchChange}
        placeholder={searchPlaceholder}
      />
      <button
        type="button"
        onClick={onSortPress}
        className="flex min-h-10 w-full items-center gap-2 rounded-lg px-1 text-left text-[15px] font-medium text-primary active:opacity-70 lg:hidden"
      >
        <ArrowDownUp className="h-4 w-4 shrink-0 opacity-80" aria-hidden />
        <span className="truncate font-medium">{t('mobile.sortBy', { field: sortLabel })}</span>
      </button>
    </div>
  );
}