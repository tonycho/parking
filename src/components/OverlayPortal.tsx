import React from 'react';
import { createPortal } from 'react-dom';

/**
 * Renders above `AppBottomNav` (z-40). Overlays inside `<main>` cannot out-stack a
 * fixed sibling nav without portaling to `document.body`.
 */
export function OverlayPortal({ children }: { children: React.ReactNode }) {
  if (typeof document === 'undefined') return null;
  return createPortal(children, document.body);
}