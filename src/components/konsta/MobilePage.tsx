import React from 'react';

type MobilePageProps = {
  children: React.ReactNode;
  /** Extra bottom inset when tab bar is visible (default tabbar safe padding). */
  withTabbar?: boolean;
  className?: string;
};

/** Tab-root wrapper — plain flex column (avoid Konsta `Page` nested scroll with in-app lists). */
export function MobilePage({ children, withTabbar = false, className = '' }: MobilePageProps) {
  return (
    <div
      className={`flex min-h-0 flex-1 flex-col overflow-hidden bg-secondary ${
        withTabbar ? 'pb-24' : 'pb-safe'
      } ${className}`}
    >
      {children}
    </div>
  );
}