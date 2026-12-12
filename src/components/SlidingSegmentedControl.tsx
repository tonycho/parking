import React, { useCallback, useLayoutEffect, useRef, useState } from 'react';

export type SlidingSegmentedControlOption<T extends string> = {
  value: T;
  label: string;
};

type SlidingSegmentedControlProps<T extends string> = {
  options: SlidingSegmentedControlOption<T>[];
  value: T;
  onChange: (value: T) => void;
  'aria-label': string;
  className?: string;
};

/** C3-style segmented tabs with a sliding selected pill (≤6 options). */
export function SlidingSegmentedControl<T extends string>({
  options,
  value,
  onChange,
  'aria-label': ariaLabel,
  className = '',
}: SlidingSegmentedControlProps<T>) {
  const containerRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [indicator, setIndicator] = useState({ left: 0, width: 0 });

  const updateIndicator = useCallback(() => {
    const index = options.findIndex((option) => option.value === value);
    const tab = index >= 0 ? tabRefs.current[index] : null;
    const container = containerRef.current;
    if (!tab || !container) {
      return;
    }
    const containerRect = container.getBoundingClientRect();
    const tabRect = tab.getBoundingClientRect();
    setIndicator({
      left: tabRect.left - containerRect.left,
      width: tabRect.width,
    });
  }, [options, value]);

  useLayoutEffect(() => {
    updateIndicator();
    const container = containerRef.current;
    if (!container) {
      return undefined;
    }
    const observer = new ResizeObserver(() => updateIndicator());
    observer.observe(container);
    return () => observer.disconnect();
  }, [updateIndicator]);

  if (options.length === 0) {
    return null;
  }

  return (
    <div
      ref={containerRef}
      role="tablist"
      aria-label={ariaLabel}
      className={`relative flex w-full rounded-sm border border-weak bg-tertiary p-1 ${className}`}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-1 top-1 rounded-xs border border-weak bg-primary shadow-sm transition-[left,width] duration-200 ease-out motion-reduce:transition-none"
        style={{ left: indicator.left, width: indicator.width }}
      />
      {options.map((option, index) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            ref={(node) => {
              tabRefs.current[index] = node;
            }}
            type="button"
            role="tab"
            aria-selected={selected}
            title={option.label}
            onClick={() => onChange(option.value)}
            className={`relative z-10 min-h-10 min-w-0 flex-1 truncate rounded-xs px-3 py-2 text-sm font-medium transition-colors ${
              selected ? 'text-primary' : 'text-secondary hover:text-primary'
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}