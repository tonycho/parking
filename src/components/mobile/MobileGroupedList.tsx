import React from 'react';
import { ChevronRight, MoreVertical } from 'lucide-react';

import { useI18n } from '../../i18n/I18nProvider';

type MobileListSectionProps = {
  title?: string;
  children: React.ReactNode;
  className?: string;
};

export function MobileListSection({ title, children, className = '' }: MobileListSectionProps) {
  return (
    <section className={`mb-5 ${className}`}>
      {title ? (
        <h2 className="mb-1.5 px-4 text-xs font-semibold uppercase tracking-wide text-secondary">
          {title}
        </h2>
      ) : null}
      <div className="overflow-hidden rounded-sm bg-primary">{children}</div>
    </section>
  );
}

type MobileListRowProps = {
  primary: React.ReactNode;
  secondary?: React.ReactNode;
  meta?: React.ReactNode;
  onClick?: () => void;
  showChevron?: boolean;
  destructive?: boolean;
  onActions?: () => void;
};

export function MobileListRow({
  primary,
  secondary,
  meta,
  onClick,
  showChevron,
  destructive = false,
  onActions,
}: MobileListRowProps) {
  const { t } = useI18n();
  const resolvedShowChevron = showChevron ?? (Boolean(onClick) && !onActions);
  const Tag = onClick ? 'button' : 'div';
  return (
    <div className="flex items-center border-b border-weak last:border-b-0">
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`flex min-w-0 flex-1 items-center gap-3 px-4 py-3.5 text-left active:bg-hover ${
        onClick ? 'cursor-pointer' : ''
      }`}
    >
      <div className="min-w-0 flex-1">
        <div
          className={`text-base font-medium leading-snug ${
            destructive ? 'text-danger' : 'text-primary'
          }`}
        >
          {primary}
        </div>
        {secondary ? (
          <div className="mt-0.5 text-sm leading-snug text-secondary">{secondary}</div>
        ) : null}
      </div>
      {meta ? <div className="shrink-0">{meta}</div> : null}
      {resolvedShowChevron && onClick ? (
        <ChevronRight className="h-5 w-5 shrink-0 text-secondary opacity-60" aria-hidden />
      ) : null}
    </Tag>
    {onActions ? (
      <button
        type="button"
        onPointerDown={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onActions();
        }}
        className="flex min-h-12 min-w-12 shrink-0 items-center justify-center text-secondary active:bg-hover"
        aria-label={t('common.actions')}
      >
        <MoreVertical className="h-5 w-5" aria-hidden />
      </button>
    ) : null}
    </div>
  );
}