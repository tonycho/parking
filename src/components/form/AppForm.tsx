import React, { useId } from 'react';
import { ChevronDown } from 'lucide-react';

/**
 * ParkSmart form fields — one outlined style on every screen, built on Tailwind + semantic tokens
 * (no MUI). Label sits in the top border (always "shrunk"), 16px text so iOS does not zoom.
 * Selects are native <select> so phones open the OS picker.
 */

const fieldTestId = { 'data-testid': 'app-form-field' } as const;

const controlBaseClassName =
  'peer block w-full rounded-xs border bg-primary px-3 text-base text-primary placeholder:text-secondary transition-colors focus:outline-none disabled:cursor-not-allowed disabled:bg-tertiary disabled:text-secondary';
const controlStateClassName = (error?: boolean) =>
  error
    ? 'border-danger focus:border-danger focus:ring-2 focus:ring-danger/30'
    : 'border-weak focus:border-accent focus:ring-2 focus:ring-accent/30';

function FieldShell({
  id,
  label,
  required,
  error,
  helperText,
  className = '',
  children,
}: {
  id: string;
  label: React.ReactNode;
  required?: boolean;
  error?: boolean;
  helperText?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`w-full ${className}`.trim()} data-app-field="">
      <div className="relative">
        {children}
        <label
          htmlFor={id}
          className={`pointer-events-none absolute -top-2 left-2.5 max-w-[calc(100%-1.25rem)] truncate bg-primary px-1 text-xs leading-4 ${
            error ? 'text-danger' : 'text-secondary peer-focus:text-primary'
          }`}
        >
          {label}
          {required ? ' *' : null}
        </label>
      </div>
      {helperText ? (
        <p className={`mt-1 px-3 text-xs ${error ? 'text-danger' : 'text-secondary'}`}>{helperText}</p>
      ) : null}
    </div>
  );
}

/** Single-column form stack (16px gap). */
export function AppFormStack({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={`flex w-full flex-col gap-4 ${className}`.trim()}>{children}</div>;
}

type HtmlInputExtras = React.InputHTMLAttributes<HTMLInputElement> &
  React.TextareaHTMLAttributes<HTMLTextAreaElement> &
  Record<`data-${string}`, string | undefined>;

export type AppFormTextFieldProps = {
  id?: string;
  name?: string;
  label: React.ReactNode;
  value?: string | number;
  onChange?: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  onFocus?: React.FocusEventHandler<HTMLInputElement | HTMLTextAreaElement>;
  onBlur?: React.FocusEventHandler<HTMLInputElement | HTMLTextAreaElement>;
  onKeyDown?: React.KeyboardEventHandler<HTMLInputElement | HTMLTextAreaElement>;
  placeholder?: string;
  type?: React.HTMLInputTypeAttribute;
  required?: boolean;
  disabled?: boolean;
  autoFocus?: boolean;
  autoComplete?: string;
  error?: boolean;
  helperText?: React.ReactNode;
  multiline?: boolean;
  minRows?: number;
  /** Kept for call-site compatibility; fields are always full width. */
  fullWidth?: boolean;
  className?: string;
  slotProps?: { htmlInput?: HtmlInputExtras; inputLabel?: unknown };
};

export function AppFormTextField({
  id,
  label,
  required,
  error,
  helperText,
  multiline,
  minRows = 3,
  className,
  slotProps,
  ...restProps
}: AppFormTextFieldProps) {
  const rest: Partial<AppFormTextFieldProps> = { ...restProps };
  delete rest.fullWidth;
  const autoId = useId();
  const resolvedId = id ?? `app-field-${autoId}`;
  const { className: htmlClassName = '', ...htmlInput } = slotProps?.htmlInput ?? {};
  const shared = {
    ...rest,
    ...fieldTestId,
    ...htmlInput,
    id: resolvedId,
    required,
    'aria-invalid': error || undefined,
  };

  return (
    <FieldShell
      id={resolvedId}
      label={label}
      required={required}
      error={error}
      helperText={helperText}
      className={className}
    >
      {multiline ? (
        <textarea
          {...(shared as React.TextareaHTMLAttributes<HTMLTextAreaElement>)}
          rows={minRows}
          className={`${controlBaseClassName} ${controlStateClassName(error)} min-h-12 py-3 ${htmlClassName}`}
        />
      ) : (
        <input
          {...(shared as React.InputHTMLAttributes<HTMLInputElement>)}
          className={`${controlBaseClassName} ${controlStateClassName(error)} h-12 ${htmlClassName}`}
        />
      )}
    </FieldShell>
  );
}

/** `onChange` event shape for {@link AppFormSelect} (native select). */
export type AppFormSelectChangeEvent = React.ChangeEvent<HTMLSelectElement>;

type AppFormSelectProps = {
  id?: string;
  name?: string;
  label: React.ReactNode;
  value: string;
  onChange: (event: AppFormSelectChangeEvent) => void;
  children: React.ReactNode;
  disabled?: boolean;
  required?: boolean;
  error?: boolean;
  helperText?: React.ReactNode;
  className?: string;
  onMouseDown?: React.MouseEventHandler<HTMLSelectElement>;
  onTouchEnd?: React.TouchEventHandler<HTMLSelectElement>;
  onFocus?: React.FocusEventHandler<HTMLSelectElement>;
  /** Accepted for call-site compatibility (native pickers manage their own open state). */
  open?: boolean;
  onOpen?: () => void;
  onClose?: () => void;
};

export function AppFormSelect({
  id,
  label,
  required,
  error,
  helperText,
  className,
  children,
  ...restProps
}: AppFormSelectProps) {
  const rest: Partial<AppFormSelectProps> = { ...restProps };
  delete rest.open;
  delete rest.onOpen;
  delete rest.onClose;
  const autoId = useId();
  const resolvedId = id ?? `app-select-${autoId}`;
  return (
    <FieldShell
      id={resolvedId}
      label={label}
      required={required}
      error={error}
      helperText={helperText}
      className={className}
    >
      <select
        {...rest}
        {...fieldTestId}
        id={resolvedId}
        required={required}
        aria-invalid={error || undefined}
        className={`${controlBaseClassName} ${controlStateClassName(error)} h-12 cursor-pointer appearance-none pr-10`}
      >
        {children}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-secondary"
        aria-hidden
      />
    </FieldShell>
  );
}

export function AppFormMenuItem({
  value,
  children,
  disabled,
}: {
  value: string;
  children: React.ReactNode;
  disabled?: boolean;
}) {
  return (
    <option value={value} disabled={disabled}>
      {children}
    </option>
  );
}
