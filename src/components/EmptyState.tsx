import React from 'react';
import type { LucideIcon } from 'lucide-react';

type EmptyStateProps = {
  message: React.ReactNode;
  icon?: LucideIcon;
  className?: string;
};

/** Empty list / no results: optional muted icon + one line, centered. */
export function EmptyState({ message, icon: Icon, className = '' }: EmptyStateProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 px-4 py-16 text-center text-sm text-secondary ${className}`.trim()}
    >
      {Icon ? <Icon className="h-10 w-10 opacity-50" aria-hidden /> : null}
      <p>{message}</p>
    </div>
  );
}
