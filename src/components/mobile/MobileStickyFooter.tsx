import React from 'react';

type MobileStickyFooterProps = {
  children: React.ReactNode;
  className?: string;
};

export function MobileStickyFooter({ children, className = '' }: MobileStickyFooterProps) {
  return (
    <div
      className={`shrink-0 border-t border-weak bg-primary/95 px-4 py-3 backdrop-blur-md lg:hidden ${className}`}
      style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom, 0px))' }}
    >
      {children}
    </div>
  );
}