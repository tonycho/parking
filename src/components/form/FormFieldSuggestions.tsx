import React, { useCallback, useId, useLayoutEffect, useState, type RefObject } from 'react';

import { OverlayPortal } from '../OverlayPortal';
import { formFieldSuggestionPanelClassName } from './formFieldStyles';

type MenuPosition = {
  top: number;
  left: number;
  width: number;
};

type FormFieldSuggestionsProps = {
  open: boolean;
  anchorRef: RefObject<HTMLElement | null>;
  children: React.ReactNode;
  /** Gap below the anchor field (px). */
  offset?: number;
};

export function FormFieldSuggestions({
  open,
  anchorRef,
  children,
  offset = 4,
}: FormFieldSuggestionsProps) {
  const listId = useId();
  const [menuPosition, setMenuPosition] = useState<MenuPosition | null>(null);

  const updateMenuPosition = useCallback(() => {
    const anchor = anchorRef.current;
    if (!anchor) {
      return;
    }
    const rect = anchor.getBoundingClientRect();
    setMenuPosition({
      top: rect.bottom + offset,
      left: rect.left,
      width: rect.width,
    });
  }, [anchorRef, offset]);

  useLayoutEffect(() => {
    if (!open) {
      setMenuPosition(null);
      return;
    }
    updateMenuPosition();
    window.addEventListener('resize', updateMenuPosition);
    window.addEventListener('scroll', updateMenuPosition, true);
    return () => {
      window.removeEventListener('resize', updateMenuPosition);
      window.removeEventListener('scroll', updateMenuPosition, true);
    };
  }, [open, updateMenuPosition]);

  if (!open || !menuPosition) {
    return null;
  }

  return (
    <OverlayPortal>
      <div
        id={listId}
        data-form-field-suggestions=""
        role="listbox"
        className={formFieldSuggestionPanelClassName}
        style={{
          top: menuPosition.top,
          left: menuPosition.left,
          width: menuPosition.width,
        }}
      >
        {children}
      </div>
    </OverlayPortal>
  );
}