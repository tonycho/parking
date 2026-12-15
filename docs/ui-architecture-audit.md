# ParkSmart UI architecture audit (Konsta Material)

Short, actionable notes after the Clinical Calm / form-unification pass.

## Duplicate form patterns to consolidate

| Area | Issue | Recommendation |
|------|--------|----------------|
| `VehicleForm` / `ViolationRecordForm` | Duplicate `carManufacturers`, `carModels`, `carColors` arrays | Extract `src/data/vehicleCatalog.ts` (single source) |
| Desktop make/model/color | Parallel searchable dropdown markup in both forms | Shared `SearchablePickerField` primitive (trigger + panel + filter input) |
| Users edit sheet | Native bordered inputs | Optional: `KonstaMobileFormList` on phone UI for parity with task forms |
| `NotificationSettings` | Large inline form + status blocks | Split sections into small components; reuse `desktopFieldClassName` |

## Imports (lazy vs eager)

- **Eager (intentional):** Tab roots (`Dashboard`, `Vehicles`, `Violations`, `Users`, `NotificationSettings`) — stable tab switching, fewer suspense flashes.
- **Lazy:** `Login`, mobile task routes (`/spot/:id`, `/vehicles/new`, etc.) — acceptable; keep preloading if tab→task latency regresses.

## Context / performance

- `ParkingContext` still centralizes spots, vehicles, and selection; any map drag or poll triggers broad consumers.
- **Low-risk win:** Split `selectedSpot` into a small context or selector hook so list pages do not re-render on map-only updates.
- **Measure before memo:** `VehicleList`, `ParkingMap` — profile React DevTools before wrapping children in `memo`.

## Shared primitives (current)

| Primitive | Path | Use |
|-----------|------|-----|
| `AppFormStack` / `AppFormTextField` / `AppFormSelect` | `components/form/AppForm.tsx` | All form fields (Tailwind outlined, native selects) |
| `BottomSheet` / `ConfirmSheet` | `components/BottomSheet.tsx`, `components/ConfirmSheet.tsx` | Every overlay and confirmation |
| `InlineAlert` / `EmptyState` | `components/InlineAlert.tsx`, `components/EmptyState.tsx` | Status boxes, empty lists |
| `formFieldStyles` | `components/form/formFieldStyles.ts` | Desktop/native fields, Konsta color tokens |
| `SearchBar` | `components/SearchBar.tsx` | List filters (`material` variant on mobile) |

### Implemented this pass

1. One outlined field style (`AppFormStack`) for all forms, including Users and Notification settings on desktop. MUI and Emotion removed (Dec 2026): Konsta is the only component library.
2. Central `formFieldStyles` + `data-testid="app-form-field"` for Playwright.
3. Primary CTA is the filled blue `ps-neutral-cta` (`--color-cta-bg: #3b8dbd`).
4. Dec 2026 consistency pass: 8 hand-built overlays moved to `BottomSheet`, one `ConfirmSheet` for deletes/resets, `InlineAlert`/`EmptyState`, raw palette colors replaced with tokens, mocked Playwright audit added (`playwright.mock.config.ts`).

### Deferred (document only)

- Extract vehicle catalog + searchable picker component.
- `AppScreen` wrapper unifying `KonstaTabScreen` / `KonstaTaskPage` padding (low visual impact).
- ParkingContext selector split (needs perf measurement).