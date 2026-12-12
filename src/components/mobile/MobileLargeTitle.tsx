import React from 'react';

type MobileLargeTitleProps = {
  title: string;
  subtitle?: string;
  trailing?: React.ReactNode;
};

/** iOS-style large title on tab root screens (mobile only). */
export function MobileLargeTitle({ title, subtitle, trailing }: MobileLargeTitleProps) {
  return (
    <div className="shrink-0 bg-secondary px-4 pb-3 pt-1 lg:hidden">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-[1.75rem] font-bold leading-tight tracking-tight text-primary">
            {title}
          </h1>
          {subtitle ? (
            <p className="mt-1 text-sm leading-relaxed text-secondary">{subtitle}</p>
          ) : null}
        </div>
        {trailing ? <div className="shrink-0 pt-1">{trailing}</div> : null}
      </div>
    </div>
  );
}