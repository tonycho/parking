import React from 'react';

type KonstaTaskPageProps = {
  children: React.ReactNode;
  className?: string;
};

/** Full-screen task shell — neutral surface (Konsta `Page` + TW4 can paint accent blue). */
export function KonstaTaskPage({ children, className = '' }: KonstaTaskPageProps) {
  return (
    <div
      className={`flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-secondary text-primary ${className}`}
    >
      {children}
    </div>
  );
}