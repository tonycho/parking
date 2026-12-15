import React from 'react';
import { List, ListItem } from 'konsta/react';
import { MoreVertical } from 'lucide-react';

import { useI18n } from '../../i18n/I18nProvider';
import { KONSTA_LIST_COLORS, KONSTA_LIST_ITEM_COLORS } from '../konsta/konstaMaterialColors';

type MobileListSectionProps = {
  title?: string;
  children: React.ReactNode;
  className?: string;
  dividers?: boolean;
};

export function MobileListSection({
  title,
  children,
  className = '',
  dividers = false,
}: MobileListSectionProps) {
  return (
    <section className={className}>
      {title ? (
        <h2 className="mb-1.5 px-5 text-xs font-normal uppercase tracking-wide text-secondary">
          {title}
        </h2>
      ) : null}
      <List
        strong
        inset
        className={`!my-0 ${dividers ? '[&_ul>li+li]:border-t [&_ul>li+li]:border-[var(--color-border-weak)]' : ''}`}
        colors={KONSTA_LIST_COLORS}
      >
        {children}
      </List>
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

  if (onActions) {
    return (
      <div className="flex items-stretch">
        <ListItem
          className="min-w-0 flex-1"
          colors={KONSTA_LIST_ITEM_COLORS}
          link={Boolean(onClick)}
          chevron={resolvedShowChevron}
          title={
            <span className={destructive ? 'text-danger' : undefined}>{primary}</span>
          }
          subtitle={secondary}
          after={meta}
          onClick={onClick}
        />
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
          className="flex min-h-11 min-w-12 shrink-0 items-center justify-center border-l border-weak bg-primary text-secondary active:bg-black/5 dark:active:bg-white/10"
          aria-label={t('common.actions')}
        >
          <MoreVertical className="h-5 w-5 opacity-70" aria-hidden />
        </button>
      </div>
    );
  }

  return (
    <ListItem
      colors={KONSTA_LIST_ITEM_COLORS}
      link={Boolean(onClick)}
      chevron={resolvedShowChevron}
      title={<span className={destructive ? 'text-danger' : undefined}>{primary}</span>}
      subtitle={secondary}
      after={meta}
      onClick={onClick}
    />
  );
}