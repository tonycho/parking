import React from 'react';
import { Search, X } from 'lucide-react';

import { useI18n } from '../i18n/I18nProvider';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

const SearchBar: React.FC<SearchBarProps> = ({ value, onChange, placeholder }) => {
  const { t } = useI18n();
  const resolvedPlaceholder = placeholder ?? t('search.placeholder');

  return (
    <div className="relative">
      <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
        <Search className="w-5 h-5 text-gray-400" />
      </div>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="block w-full p-2 pl-10 pr-10 text-sm text-primary border border-weak rounded-sm bg-primary focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        placeholder={resolvedPlaceholder}
      />
      {value && (
        <button
          type="button"
          className="absolute inset-y-0 right-0 flex items-center pr-3"
          onClick={() => onChange('')}
        >
          <X className="w-5 h-5 text-gray-400 hover:text-gray-600" />
        </button>
      )}
    </div>
  );
};

export default SearchBar;