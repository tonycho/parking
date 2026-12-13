import React from 'react';
import { List, ListInput } from 'konsta/react';
import { konstaListInputColors } from '../form/formFieldStyles';

type KonstaMobileFormListProps = {
  children: React.ReactNode;
  className?: string;
};

/** Material inset list for full-screen mobile task forms (outlined fields). */
export function KonstaMobileFormList({ children, className = '' }: KonstaMobileFormListProps) {
  return (
    <List strong inset outline className={`!my-0 !mx-0 ${className}`.trim()}>
      {children}
    </List>
  );
}

type KonstaMobileListInputProps = {
  label: string;
  inputId: string;
  name: string;
  value: string;
  onInput: (e: React.FormEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
  placeholder?: string;
  type?: string;
  required?: boolean;
  clearButton?: boolean;
  inputMode?: string;
  inputClassName?: string;
  media?: React.ReactNode;
  disabled?: boolean;
  autoCapitalize?: string;
  autoComplete?: string;
  autoCorrect?: string;
  spellCheck?: string | boolean;
  children?: React.ReactNode;
};

/** Konsta Material {@link ListInput} — outlined + token colors; selects use `dropdown`. */
export function KonstaMobileListInput({
  label,
  inputId,
  name,
  value,
  onInput,
  placeholder,
  type = 'text',
  required,
  clearButton,
  inputMode,
  inputClassName = '',
  media,
  disabled,
  autoCapitalize,
  autoComplete,
  autoCorrect,
  spellCheck,
  children,
}: KonstaMobileListInputProps) {
  const isSelect = type === 'select';

  return (
    <ListInput
      label={label}
      inputId={inputId}
      name={name}
      type={type}
      value={value}
      onInput={onInput}
      placeholder={placeholder}
      required={required}
      clearButton={clearButton && !isSelect}
      dropdown={isSelect}
      inputMode={inputMode}
      media={media}
      disabled={disabled}
      inputClassName={inputClassName}
      autoCapitalize={autoCapitalize}
      autoComplete={autoComplete}
      autoCorrect={autoCorrect}
      spellCheck={spellCheck}
      outline
      colors={konstaListInputColors}
      data-testid="app-form-field"
    >
      {children}
    </ListInput>
  );
}