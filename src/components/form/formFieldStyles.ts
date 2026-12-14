/** Shared form field tokens — slate / black accent (#0F172A) / MUI outlined (mobile-first). */

export const desktopLabelClassName = 'mb-1 block text-sm font-medium text-primary';

export const desktopFieldClassName =
  'w-full min-h-11 rounded-xs border border-weak bg-primary px-3 py-2 text-sm text-primary placeholder:text-secondary focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30';

export const desktopFieldErrorClassName =
  'border-danger focus:border-danger focus:ring-danger/30';

export const desktopSelectClassName =
  'h-9 min-h-11 w-full cursor-pointer rounded-xs border border-weak bg-primary pl-3 pr-8 text-sm text-primary focus:border-accent focus:outline-none disabled:opacity-50';

export const desktopCompactSelectClassName =
  'h-9 pl-3 pr-8 text-sm border border-weak rounded-xs bg-primary text-primary focus:outline-none focus:border-accent cursor-pointer disabled:opacity-50';

export const desktopPickerTriggerClassName =
  'w-full min-h-11 cursor-pointer rounded-xs border border-weak bg-primary px-3 py-2 text-sm text-primary';

export const desktopPickerDisabledClassName =
  'w-full min-h-11 rounded-xs border border-weak bg-tertiary px-3 py-2 text-sm text-secondary';

export const desktopDropdownPanelClassName =
  'absolute z-50 mt-1 max-h-48 w-full overflow-y-auto rounded-xs border border-weak bg-primary shadow-lg';

export const desktopDropdownSearchClassName =
  'w-full rounded-xs border border-weak bg-primary px-2 py-1 text-sm text-primary placeholder:text-secondary focus:border-accent focus:outline-none';

export const desktopDropdownItemClassName =
  'cursor-pointer p-2 text-primary hover:bg-hover';

export const desktopSuggestionPanelClassName =
  'absolute z-50 mt-1 max-h-48 w-full overflow-y-auto rounded-xs border border-weak bg-primary shadow-lg';

/** Portaled autocomplete panel — `fixed` + anchor rect (mobile scroll shells). */
export const formFieldSuggestionPanelClassName =
  'fixed z-[60] max-h-48 overflow-y-auto rounded-xs border border-weak bg-primary shadow-lg';

/** Parking spot label chip — readable in light and dark. */
export const spotBadgeClassName =
  'inline-flex max-w-[40%] shrink-0 items-center truncate rounded-full border border-weak bg-tertiary px-2.5 py-0.5 text-xs font-medium text-primary';

/** Cancel / Close — white surface, weak border (not primary Save/Register). */
export const desktopSecondaryButtonClassName =
  'ps-chip-unselected rounded-xs px-4 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50';

export const neutralSecondaryButtonLargeClassName =
  'ps-chip-unselected min-h-11 rounded-xs px-4 py-2 text-base font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50';

/** Default save / primary action — tertiary fill + strong border (`ps-neutral-cta`). */
export const neutralCtaButtonClassName =
  'ps-neutral-cta rounded-xs px-4 py-2 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50';

export const neutralCtaButtonLargeClassName =
  'ps-neutral-cta min-h-11 rounded-xs px-4 py-2 text-base font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50';

export const chipSelectedClassName = 'ps-chip-selected rounded-xs font-medium';
export const chipUnselectedClassName =
  'ps-chip-unselected rounded-xs transition-colors';

export const destructiveOutlinedButtonClassName =
  'ps-destructive-outlined rounded-xs px-4 py-2 text-sm font-medium transition-colors';

/** Form footers (sheets, pinned bars) — match {@link neutralCtaButtonLargeClassName} type size. */
export const destructiveOutlinedButtonLargeClassName =
  'ps-destructive-outlined min-h-11 rounded-xs px-4 py-2 text-base font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50';

/** Primary actions in bottom sheets and sticky footers (16px). */
export const slideUpActionButtonClassName = neutralCtaButtonLargeClassName;

/** Secondary actions in bottom sheets (Cancel, Close). */
export const slideUpSecondaryActionButtonClassName = neutralSecondaryButtonLargeClassName;

/** Destructive actions in bottom sheets and sticky footers (16px). */
export const slideUpDestructiveActionButtonClassName = destructiveOutlinedButtonLargeClassName;

/** Full-width list rows in {@link MobileActionSheet} (16px, no outline). */
export const slideUpListActionClassName =
  'flex min-h-11 w-full items-center rounded-xs px-4 text-left text-base font-medium active:bg-tertiary';

/** Konsta Material {@link ListInput} — outlined fields aligned to ParkSmart tokens. */
export const konstaListInputColors = {
  bgMaterial: 'bg-tertiary dark:bg-tertiary',
  outlineBorderMaterial: 'border-weak dark:border-weak',
  outlineBorderFocusMaterial: 'border-accent dark:border-accent',
  outlineLabelBgMaterial: 'bg-primary dark:bg-primary',
  labelTextMaterial: 'text-secondary dark:text-secondary',
  labelTextFocusMaterial: 'text-accent dark:text-accent',
  errorText: 'text-danger',
  errorBorder: 'border-danger',
};