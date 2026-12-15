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

/** Icon-only toolbar / row action (close, edit, delete). Pair with a 16–20px Lucide icon. */
export const iconButtonClassName =
  'inline-flex min-h-11 min-w-11 items-center justify-center rounded-xs text-secondary transition-colors hover:bg-hover hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/30';

/** Bordered icon button for map / list toolbars. */
export const iconButtonOutlinedClassName =
  'inline-flex min-h-11 min-w-11 items-center justify-center rounded-xs border border-weak bg-primary p-2 text-secondary transition-colors hover:bg-tertiary hover:text-primary';

/** Tab-screen header action (e.g. + Add) — same on every tab root. */
export const headerIconButtonClassName =
  'flex min-h-11 min-w-11 items-center justify-center rounded-full text-primary active:opacity-60';

/** Icon-only destructive row action (trash). */
export const iconButtonDestructiveClassName =
  'inline-flex min-h-11 min-w-11 items-center justify-center rounded-xs text-danger transition-colors hover:bg-danger-weak focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/30';

/** Inline text link inside tables and rows (plate, phone). */
export const textLinkClassName =
  'font-medium text-primary underline-offset-2 hover:underline focus:outline-none focus-visible:underline';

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

