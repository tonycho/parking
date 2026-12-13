# Agent instructions (ParkSmart)

Before changing UI, forms, or styling, read **Mandatory UX defaults** in:

`.claude/skills/repo/frontend/SKILL.md`

High level:

- Neutral outlined CTAs only (`neutralCtaButtonClassName`, `ps-neutral-cta`) — no accent/brand button fills.
- One column MUI outlined forms (`AppFormStack`) on mobile/login.
- Konsta `primary` Tailwind token is brand indigo; use `ps-*` button classes or semantic CSS vars on `<button>`.

Run Playwright UI consistency tests after substantive frontend changes.