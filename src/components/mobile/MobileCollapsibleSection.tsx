import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

import { BottomSheet } from '../BottomSheet';

type MobileCollapsibleSectionProps = {
  title: string;
  description?: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
};

/**
 * Desktop: static section. Mobile: summary row opens a sliding bottom sheet
 * (tap scrim above to close; drag handle up/down to expand or dismiss).
 */
export function MobileCollapsibleSection({
  title,
  description,
  defaultOpen = false,
  children,
}: MobileCollapsibleSectionProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <section className="mt-6 lg:mt-8">
      <button
        type="button"
        className="flex w-full items-start justify-between gap-3 rounded-sm border border-weak bg-primary px-4 py-3 text-left lg:hidden"
        onClick={() => setOpen(true)}
        aria-expanded={open}
      >
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-primary">{title}</h2>
          {description ? (
            <p className="mt-1 text-sm text-secondary">{description}</p>
          ) : null}
        </div>
        <ChevronDown
          className={`mt-0.5 h-5 w-5 shrink-0 text-secondary transition-transform ${open ? 'rotate-180' : ''}`}
          aria-hidden
        />
      </button>

      <BottomSheet
        open={open}
        onClose={() => setOpen(false)}
        title={title}
        subtitle={description}
        size="full"
        showCloseButton
        swipeToDismiss
      >
        {children}
      </BottomSheet>

      <div className="hidden lg:block">
        <h2 className="mb-1 text-sm font-semibold text-primary">{title}</h2>
        {description ? <p className="mb-4 text-xs text-secondary">{description}</p> : null}
        {children}
      </div>
    </section>
  );
}