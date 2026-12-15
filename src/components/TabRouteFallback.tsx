import React from 'react';

/** In-tab loading — keeps shell/tab bar mounted (unlike full-page RouteFallback). */
export function TabRouteFallback() {
  return (
    <div
      className="flex min-h-0 flex-1 flex-col bg-primary"
      data-testid="tab-route-fallback"
    >
      <div className="space-y-3 px-4 pt-4">
        <div className="h-9 w-2/3 animate-pulse rounded-sm bg-tertiary" />
        <div className="h-4 w-full animate-pulse rounded-sm bg-tertiary" />
        <div className="mt-4 h-10 animate-pulse rounded-sm bg-tertiary" />
      </div>
      <div className="mt-4 space-y-2 px-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="h-[72px] animate-pulse rounded-sm bg-tertiary"
          />
        ))}
      </div>
    </div>
  );
}