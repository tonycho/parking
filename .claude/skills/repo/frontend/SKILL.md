# Frontend Development Workflow (ParkSmart)

Mobile-first church parking app: **React 19**, **Tailwind CSS v4**, **Konsta UI v5 (Material)** for the shell, Tailwind-built outlined fields for forms (`components/form/AppForm.tsx`), **Roboto**. Konsta is the only component library: no MUI, Emotion or other kits. Four locales: `en`, `zh-TW`, `zh-CN`, `vi` (`src/i18n/locales/*`). Every user-facing string goes through `t()` and must exist in all four.

---

## Mandatory UX defaults (read first)

| Rule | Do | Never |
| ---- | -- | ----- |
| **Primary CTA** | One per form/sheet: `neutralCtaButtonClassName` / `slideUpActionButtonClassName` (`ps-neutral-cta`) for Save, Update, Register, Record, Next. This is the **filled blue** button (`--color-cta-bg: #3b8dbd`, white text) — the intended look. | Other fills: `bg-accent`, `bg-brand-*`, Konsta filled brand, green/red filled actions |
| **Secondary** | Cancel, Close, Back, Send test: `desktopSecondaryButtonClassName` / `slideUpSecondaryActionButtonClassName` / `neutralSecondaryButtonLargeClassName` | Hand-written `border border-gray-300 …` buttons |
| **Destructive** | `destructiveOutlinedButtonClassName` / `slideUpDestructiveActionButtonClassName` (outline + danger text) | Solid `bg-danger` buttons |
| **Icon buttons** | `iconButtonClassName` (row/toolbar), `iconButtonOutlinedClassName` (bordered map toolbar), `iconButtonDestructiveClassName` (trash), `headerIconButtonClassName` (tab-screen `+`) | Ad-hoc `p-1 text-gray-500 hover:…` |
| **Links in tables** | `textLinkClassName` | `text-blue-600` |
| **Dialogs** | `BottomSheet` for every overlay (slides up on phone, centered dialog ≥ lg). Title via `title`/`subtitle` props; widen on desktop with `desktopMaxWidthClass`. Forms inside a sheet pass `showChrome={false}` so the sheet owns the title. | Hand-built `fixed inset-0` overlays, custom X buttons |
| **Confirmations** | `ConfirmSheet` (title, body, confirm label; destructive by default) | `window.confirm`, bespoke confirm modals |
| **Status boxes** | `InlineAlert` (`tone`: danger, warning, success, info) | `bg-red-50 border-red-200 text-red-800` etc. |
| **Empty lists** | `EmptyState` (optional Lucide icon + one line) | Per-page empty markup |
| **Forms** | One column: `AppFormStack` + `AppFormTextField` / `AppFormSelect` on **all** breakpoints (mobile task pages, sheets, Users, Notification settings, Login). `desktopFieldClassName` only for the desktop searchable pickers inside `VehicleForm` / `ViolationRecordForm` and compact inline table selects. | Bare `<input>`/`<select>` next to `AppForm` fields in the same form; MUI or other component kits, 2-column mobile forms |
| **Segments / chips** | Konsta `Segmented` + `neutralSegmentedColors` (`ParkingLotTabs.tsx`); filters/days use `chipSelectedClassName` / `chipUnselectedClassName` | Konsta `Segmented` defaults (brand pill) |
| **Color** | Semantic classes only (`text-primary`, `text-secondary`, `text-danger`, `bg-tertiary`, `bg-danger-weak`, `border-weak`, `border-danger-weak` …). Map spot fills come from `constants/parkingSpotPalette.ts`. | Raw Tailwind palette (`gray-*`, `slate-*`, `red-50…900`, `blue-600`), hex in className |
| **Konsta collision** | Konsta maps Tailwind `primary` to brand navy. Plain `bg-primary`/`text-primary` are overridden in `semantic-utilities.css`, but **variant** forms (`lg:bg-primary`, `md:text-primary`) are not: use `lg:bg-[var(--color-primary-bg)]`. | `lg:bg-primary` (paints rows navy) |
| **Radius** | `rounded-xs` (2px) controls, `rounded-sm` (4px) cards/sheets/alerts, `rounded-full` for pills, dots, icon circles | `rounded`, `rounded-md`, `rounded-lg`, `rounded-xl`, `rounded-2xl` |
| **Type** | Named sizes from `@theme` in `index.css`: `text-tab-title` (tab h1), `text-task-title` / `text-task-title-compact` (task navbar), `text-list` (list toolbar / subtitles); otherwise `text-xs/sm/base` | New `text-[Npx]` values |

**Performance rules:**
- Read state with the narrowest hook: `useSession()` (auth/role/onboarding), `useParkingData()` (lots, vehicles, actions), `useParkingUi()` (map selection + search). `useParking()` merges all three and re-renders on every change; use it only where a page needs a mix.
- Never put the app back behind the full-screen loader after the first load (no flipping `roleResolved` / `isLoading`); reload in the background.
- Refetches keep the current list on screen (spinner only on first load). Don't put `t` in fetch dependencies (use a ref).
- New lazy task pages go in `preloadTaskRoutes` in `AuthenticatedLayout.tsx`. `e2e/mocked/no-flicker.spec.ts` guards flicker and first-tap loading.

**Definition of done for UI work:** `npm run build` (runs `tsc -b`, must be clean), `npx eslint .` with 0 errors, and the mocked Playwright UI audit green:

```bash
npx playwright test -c playwright.mock.config.ts
# in a Claude cloud container add: PW_CHROMIUM_PATH=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome
```

It runs the app against an offline Supabase mock (`e2e/mocked/mockSupabase.ts`), opens every tab and sheet on a phone and a desktop viewport, screenshots them to `test-results/ui-audit/`, and fails on: native `confirm()` dialogs, button radius drift, raw palette colors, raw i18n keys on screen, dark table rows, dialogs without a title, fields outside the shared `AppForm` style, field height/radius drift, any MUI class, and tab titles that differ in size. Add a step there when you add a screen or sheet.

---

## Screen structure

| Screen kind | Shell | Notes |
| ----------- | ----- | ----- |
| Tab roots (`/`, `/vehicles`, `/violations`, `/users`, `/settings/notifications`) | `KonstaTabScreen` (`title`, `subtitle`, `trailing`, `toolbar`) | Body padding from `pageBodyScrollInnerClassName` (`components/PageHeader/PageHeader.tsx`); phone lists use `MobileListSection` / `MobileListRow`, desktop uses tables with `SortableTableHeader` |
| Task routes (`/spot/:id`, `/vehicles/new`, `/vehicles/edit/:plate`, `/vehicles/park/:plate`, `/violations/new`, `/violations/history/:plate`) | `KonstaTaskPage` + `KonstaTaskNavbar` (`title`, `subtitle`, back) | Pinned actions in `MobileStickyFooter`: primary first, Cancel below |
| Overlays | `BottomSheet`, `ConfirmSheet`, `MobileActionSheet`, `MobileSortSheet` | On phones, add/edit/history open task routes; on desktop the same content opens in a `BottomSheet` |
| Navigation | `KonstaMobileTabbar`, `KonstaMoreSheet` | Active tab = semibold text, no icon capsule |

Desktop button order in sheets and forms: **Cancel left, primary (and destructive) right**. Phone: full-width stack, primary on top, Cancel last.

## Shared components

| Component | Path | Use for |
| --------- | ---- | ------- |
| `BottomSheet` | `components/BottomSheet.tsx` | Every overlay |
| `ConfirmSheet` | `components/ConfirmSheet.tsx` | Delete / reset confirmations |
| `InlineAlert` | `components/InlineAlert.tsx` | Warnings, errors, results inside pages and forms |
| `EmptyState` | `components/EmptyState.tsx` | Empty lists and no-results |
| `ViolationHistoryList` | `components/ViolationHistoryList.tsx` | One plate's violations (task page + desktop sheet) |
| `SlideUpSheetHeader` | `components/mobile/SlideUpSheetHeader.tsx` | Sheet header (used by `BottomSheet`) |
| `MobileListToolbar`, `MobileSortSheet`, `MobileActionSheet` | `components/mobile/` | Search + sort row, sort picker, row actions |
| `AppFormStack`, `AppFormTextField`, `AppFormSelect`, `AppFormMenuItem` | `components/form/AppForm.tsx` | All form fields (label in the top border, 48px tall, 16px text; selects are native so phones open the OS picker) |
| Button / field class tokens | `components/form/formFieldStyles.ts` | Every button and remaining native field |
| `ParkingLotTabs` | `components/ParkingLotTabs.tsx` | Lot switcher |

## Loading states

No full-page spinners on tab roots. Use `animate-pulse rounded-sm bg-tertiary` blocks (`TabRouteFallback`, list skeletons). Spinners are only for inline button progress (`Loader2 h-4 w-4 animate-spin`).

## Icons

Lucide only. `h-4 w-4` inside buttons and table cells, `h-5 w-5` for icon buttons and list meta, `h-6 w-6` for tab-screen header actions.

## Styling entry points

| File | Purpose |
| ---- | ------- |
| `src/index.css` | Tailwind + Konsta imports, `@theme` brand colors and named type sizes, keyframes |
| `src/styles/semantic-utilities.css` | Light/dark CSS variables, semantic utility classes, `ps-*` button classes |
| `src/styles/konsta-surface-overrides.css` | Konsta Material surface overrides |
