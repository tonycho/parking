import React from 'react';
import { createPortal } from 'react-dom';

/** Portal overlays to `document.body` so they stack above the Konsta tab bar. */
export function OverlayPortal({ children }: { children: React.ReactNode }) {
  if (typeof document === 'undefined') return null;
  return createPortal(children, document.body);
}