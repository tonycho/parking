# Agent instructions (ParkSmart)

Before changing UI, forms, or styling, read **Mandatory UX defaults** in:

`.claude/skills/repo/frontend/SKILL.md`

High level:

- One primary CTA per form or sheet: `neutralCtaButtonClassName` / `ps-neutral-cta`, the filled blue button (`--color-cta-bg`). No other filled buttons; destructive actions are outlined (`ps-destructive-outlined`).
- Every overlay is a `BottomSheet`; every confirmation is a `ConfirmSheet` (never `window.confirm`). Status boxes use `InlineAlert`, empty lists use `EmptyState`.
- One UI library: Konsta (shell) + Tailwind. MUI was removed; do not add another component library. One-column outlined forms via `components/form/AppForm.tsx` (`AppFormStack`, `AppFormTextField`, `AppFormSelect` = native select) on all breakpoints.
- Semantic color classes only. Konsta maps the Tailwind `primary` token to brand navy, so never use variant forms like `lg:bg-primary`; use `lg:bg-[var(--color-primary-bg)]`.
- Every string through `t()`, present in `en`, `zh-TW`, `zh-CN` and `vi`.

After substantive frontend changes run the mocked UI audit (no credentials needed):

```bash
npx playwright test -c playwright.mock.config.ts
```
