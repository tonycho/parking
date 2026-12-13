import { desktopFieldClassName } from '../form/formFieldStyles';

/** Horizontal + vertical inset for full-screen mobile task forms below the Konsta navbar. */
export const mobileFormPaddingClassName = 'px-4 pt-4 pb-4';

/** Native `<select>` / fallback fields when not using Konsta {@link ListInput}. */
export const mobileFieldClassName = `${desktopFieldClassName} text-base py-2.5`;

export const mobilePlateInputProps = {
  inputMode: 'text' as const,
  autoCapitalize: 'characters' as const,
  autoCorrect: 'off' as const,
  spellCheck: false,
  autoComplete: 'off' as const,
};

export const mobileTelInputProps = {
  inputMode: 'tel' as const,
  autoComplete: 'tel' as const,
};