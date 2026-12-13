import React from 'react';

import { BottomSheet } from '../BottomSheet';

export type MobileAction = {
  id: string;
  label: string;
  onPress: () => void;
  destructive?: boolean;
};

type MobileActionSheetProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  actions: MobileAction[];
};

export function MobileActionSheet({ open, onClose, title, actions }: MobileActionSheetProps) {
  return (
    <BottomSheet open={open} onClose={onClose} title={title} maxHeightClass="max-h-[min(60dvh,20rem)]">
      <ul className="divide-y divide-border-weak px-2 pb-4">
        {actions.map((action) => (
          <li key={action.id}>
            <button
              type="button"
              className={`flex min-h-12 w-full items-center px-4 text-left text-base font-medium active:bg-hover ${
                action.destructive
                  ? 'text-[var(--color-text-danger)]'
                  : 'text-[var(--color-text-primary)]'
              }`}
              onClick={() => {
                onClose();
                action.onPress();
              }}
            >
              {action.label}
            </button>
          </li>
        ))}
      </ul>
    </BottomSheet>
  );
}