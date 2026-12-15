/** Page body layout helpers shared by tab screens (title chrome lives in KonstaTabScreen). */
/** Align header title row with the standard page body (full width, horizontal padding only). */
export const pageHeaderContentWrapperClassName = 'w-full min-w-0 px-4 md:px-8';

export const pageBodyPaddingClassName = 'w-full min-w-0 px-4 md:px-8 pb-6';

/** Page body that fills remaining height (table/list areas use nested overflow-auto). */
export const pageBodyClassName = `flex min-h-0 flex-1 flex-col ${pageBodyPaddingClassName}`;

/** Scroll viewport below PageHeader — sibling of header inside `overflow-hidden` page shell. */
export const pageBodyScrollClassName =
  'min-h-0 w-full min-w-0 flex-1 overflow-x-auto overflow-y-auto';

export const pageBodyScrollInnerClassName = `flex flex-col ${pageBodyPaddingClassName}`;
