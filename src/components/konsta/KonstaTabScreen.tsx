import React from 'react';

type KonstaTabScreenProps = {
  title: string;
  subtitle?: string;
  trailing?: React.ReactNode;
  /** Pinned search/sort — not inside the scrolling list. */
  toolbar?: React.ReactNode;
  /** When false, omit the divider under `toolbar` (e.g. map chrome with no extra rule). */
  toolbarDivider?: boolean;
  children: React.ReactNode;
  className?: string;
  /** When false, body fills remaining space without its own scroll (e.g. map). */
  scrollBody?: boolean;
};

/** Simple tab screen: one title row, optional toolbar, one scroll region. */
export function KonstaTabScreen({
  title,
  subtitle,
  trailing,
  toolbar,
  toolbarDivider = true,
  children,
  className = '',
  scrollBody = true,
}: KonstaTabScreenProps) {
  return (
    <div
      className={`flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-primary ${className}`}
    >
      <header className="shrink-0 px-4 pb-2 pt-2">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h1 className="text-[1.625rem] font-semibold leading-tight tracking-tight text-primary">
              {title}
            </h1>
            {subtitle ? (
              <p className="mt-1 line-clamp-2 text-[15px] leading-snug text-secondary">
                {subtitle}
              </p>
            ) : null}
          </div>
          {trailing ? <div className="shrink-0 pt-0.5">{trailing}</div> : null}
        </div>
      </header>
      {toolbar ? (
        <div
          className={`shrink-0 bg-primary px-4 pb-3 ${
            toolbarDivider ? 'border-b border-weak/80' : ''
          }`}
        >
          {toolbar}
        </div>
      ) : null}
      <div
        className={`konsta-tab-screen-scroll relative min-h-0 min-w-0 flex-1 ${
          scrollBody
            ? 'touch-pan-y overflow-x-hidden overflow-y-auto overscroll-contain'
            : 'flex flex-col overflow-hidden'
        }`}
      >
        {children}
      </div>
    </div>
  );
}