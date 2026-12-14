import React from 'react';
import { Search, X } from 'lucide-react';

import { useI18n } from '../i18n/I18nProvider';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  /** Material filled search field (mobile lists). */
  variant?: 'default' | 'material';
}

const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChange,
  placeholder,
  variant = 'default',
}) => {
  const { t } = useI18n();
  const resolvedPlaceholder = placeholder ?? t('search.placeholder');

  const searchFieldClassName =
    'block w-full rounded-xs border border-weak bg-tertiary p-2 text-base text-primary placeholder:text-secondary focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30';

  const inputClassName =
    variant === 'material'
      ? `${searchFieldClassName} min-h-12 pl-11 pr-11`
      : `${searchFieldClassName} min-h-11 pl-10 pr-10`;

  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
        <Search className="h-[18px] w-[18px] text-secondary opacity-80" aria-hidden />
      </div>
      <input
        type="search"
        enterKeyHint="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={inputClassName}
        placeholder={resolvedPlaceholder}
      />
      {value && (
        <button
          type="button"
          className="absolute inset-y-0 right-0 flex items-center pr-4"
          onClick={() => onChange('')}
        >
          <X className="h-5 w-5 text-secondary hover:text-primary" />
        </button>
      )}
    </div>
  );
};

export default SearchBar;