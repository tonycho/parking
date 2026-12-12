import React from 'react';

import { pageHeaderContentWrapperClassName } from './PageHeader/PageHeader';

export type AppContentTopNavProps = {
  title: string;
  rightContent?: React.ReactNode;
};

/**
 * Sticky app title strip — matches {@link PageHeader} padding; extra left inset below `sm` for the menu button.
 */
export function AppContentTopNav({ title, rightContent }: AppContentTopNavProps) {
  return (
    <div className="sticky top-0 z-30 w-full shrink-0 border-b border-weak bg-primary">
      <div
        className={`${pageHeaderContentWrapperClassName} flex min-h-[2.25rem] items-center justify-between gap-3 max-sm:pl-10`}
      >
        <h2 className="min-w-0 truncate text-base font-medium leading-none text-primary">{title}</h2>
        {rightContent ? <div className="shrink-0">{rightContent}</div> : null}
      </div>
    </div>
  );
}
