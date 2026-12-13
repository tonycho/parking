import React from 'react';
import Stack from '@mui/material/Stack';
import TextField, { type TextFieldProps } from '@mui/material/TextField';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Select, { type SelectChangeEvent, type SelectProps } from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import type { MenuProps } from '@mui/material/Menu';

/** Menus inside mobile scroll shells — portal to body, stable anchor, no scroll-lock jitter. */
export const appFormSelectMenuProps: Partial<MenuProps> = {
  disableScrollLock: true,
  anchorOrigin: { vertical: 'bottom', horizontal: 'left' },
  transformOrigin: { vertical: 'top', horizontal: 'left' },
  slotProps: {
    paper: {
      sx: { maxHeight: 'min(280px, 40dvh)' },
    },
    popper: {
      modifiers: [
        { name: 'flip', enabled: true },
        {
          name: 'preventOverflow',
          enabled: true,
          options: { altAxis: true, altBoundary: true, tether: true, rootBoundary: 'viewport' },
        },
      ],
    },
  },
};

const fieldTestId = { 'data-testid': 'app-form-field' } as const;

/** Single-column MD3-style outlined form (MUI). */
export function AppFormStack({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Stack spacing={2} className={`w-full ${className}`.trim()}>
      {children}
    </Stack>
  );
}

export function AppFormTextField(props: TextFieldProps) {
  const { slotProps, inputProps, ...rest } = props;
  return (
    <TextField
      {...rest}
      slotProps={{
        ...slotProps,
        htmlInput: {
          ...fieldTestId,
          ...(slotProps?.htmlInput as object),
          ...inputProps,
        },
      }}
    />
  );
}

type AppFormSelectProps = Omit<SelectProps, 'onChange'> & {
  label: string;
  onChange: (event: SelectChangeEvent<string>) => void;
  children: React.ReactNode;
};

export function AppFormSelect({ label, id, labelId, children, ...rest }: AppFormSelectProps) {
  const resolvedId = id ?? `app-select-${label.replace(/\s+/g, '-').toLowerCase()}`;
  const resolvedLabelId = labelId ?? `${resolvedId}-label`;

  return (
    <FormControl>
      <InputLabel id={resolvedLabelId}>{label}</InputLabel>
      <Select
        {...rest}
        id={resolvedId}
        labelId={resolvedLabelId}
        label={label}
        inputProps={fieldTestId}
        MenuProps={{
          ...appFormSelectMenuProps,
          autoFocus: false,
          disableAutoFocus: true,
          disableAutoFocusItem: true,
          ...(rest.MenuProps ?? {}),
          slotProps: {
            ...appFormSelectMenuProps.slotProps,
            ...(rest.MenuProps?.slotProps ?? {}),
            popper: {
              ...appFormSelectMenuProps.slotProps?.popper,
              ...(rest.MenuProps?.slotProps?.popper ?? {}),
              modifiers: [
                ...(appFormSelectMenuProps.slotProps?.popper?.modifiers ?? []),
                ...(rest.MenuProps?.slotProps?.popper?.modifiers ?? []),
              ],
            },
            paper: {
              ...appFormSelectMenuProps.slotProps?.paper,
              ...(rest.MenuProps?.slotProps?.paper ?? {}),
            },
          },
        }}
      >
        {children}
      </Select>
    </FormControl>
  );
}

export { MenuItem as AppFormMenuItem };