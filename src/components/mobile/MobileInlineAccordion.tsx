import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

type MobileInlineAccordionProps = {
  title: string;
  description?: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
};

/** Collapsible section on phone; always expanded on `lg+` (admin / long forms). */
export function MobileInlineAccordion({
  title,
  description,
  defaultOpen = false,
  children,
}: MobileInlineAccordionProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <section className="c3-card">
      <button
        type="button"
        className="flex w-full items-start justify-between gap-3 text-left lg:pointer-events-none lg:cursor-default"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-primary">{title}</h2>
          {description ? <p className="mt-1 text-xs text-secondary">{description}</p> : null}
        </div>
        <ChevronDown
          className={`mt-0.5 h-5 w-5 shrink-0 text-secondary transition-transform duration-200 lg:hidden ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden
        />
      </button>
      <div
        className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out lg:!mt-4 lg:grid-rows-[1fr] lg:opacity-100 ${
          open ? 'mt-4 grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0 lg:grid-rows-[1fr] lg:opacity-100'
        }`}
      >
        <div className="min-h-0 overflow-hidden lg:overflow-visible">{children}</div>
      </div>
    </section>
  );
}