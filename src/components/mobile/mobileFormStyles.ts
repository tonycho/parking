/** Horizontal + vertical inset for full-screen mobile forms below {@link MobileNavBar}. */
export const mobileFormPaddingClassName = 'px-4 pt-4 pb-4';

/** Shared mobile form field styling (16px+, C3 tokens, iOS zoom-safe). */
export const mobileFieldClassName =
  'w-full min-h-11 rounded-sm border border-weak bg-tertiary px-3 text-base text-primary placeholder:text-secondary focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent';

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