/** ParkSmart surfaces for Konsta Material `colors` props (no md-light-surface tints). */

const shellBg = 'bg-primary dark:bg-primary';

export const KONSTA_LIST_COLORS = {
  strongBgMaterial: shellBg,
  outlineMaterial: 'border-weak dark:border-weak',
} as const;

export const KONSTA_LIST_ITEM_COLORS = {
  primaryTextMaterial: 'text-primary dark:text-primary',
  secondaryTextMaterial: 'text-secondary dark:text-secondary',
  groupTitleBgMaterial: 'bg-transparent dark:bg-transparent',
  menuListItemBgMaterial: shellBg,
  menuListItemActiveBgMaterial: 'bg-tertiary dark:bg-tertiary',
  activeBgMaterial: 'active:bg-tertiary dark:active:bg-tertiary',
  touchRipple: '',
} as const;

export const KONSTA_TOOLBAR_COLORS = {
  bgMaterial: shellBg,
  tabbarHighlightBgMaterial: 'bg-transparent dark:bg-transparent',
} as const;

export const KONSTA_BLOCK_COLORS = {
  strongBgMaterial: shellBg,
  textMaterial: 'text-primary dark:text-primary',
  outlineMaterial: 'border-weak dark:border-weak',
} as const;

export const KONSTA_SHEET_COLORS = {
  bgMaterial: shellBg,
} as const;