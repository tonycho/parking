import React from 'react';

import { BottomSheet } from '../BottomSheet';
import { slideUpListActionClassName } from '../form/formFieldStyles';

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
      <ul className="px-2 pb-4">
        {actions.map((action) => (
          <li key={action.id} className="border-b border-weak last:border-b-0">
            <button
              type="button"
              className={`${slideUpListActionClassName} ${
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