---
name: add-portfolio-theme
description: >-
  Use when adding or modifying a portfolio presentation theme in Folyn (such as
  Bento or future themes) so themes stay strictly decoupled from database and
  auth layers and render purely from PortfolioViewModel.
---

# Add Portfolio Theme Runbook

Follow this proven Folyn pattern (established in M1.7 `MinimalTheme`) whenever creating or updating a public/preview portfolio theme.

## Non-Negotiable Presentation Invariant

Files inside `src/components/themes/` MUST ONLY import:
- Types/helpers from [view-model.ts](../../../src/lib/portfolio/view-model.ts)
- UI primitives from `src/components/ui/*`
- React, `next/link`, and `lucide-react` icons

**NEVER** import `src/db`, `src/lib/supabase`, or `src/server` inside a theme component.

## Steps

1. **Register the Theme Key**
   - Add the new key to `ThemeKey` in [tenants.ts](../../../src/db/schema/tenants.ts) (stored as `varchar(32)`, requiring zero Postgres `ENUM` migrations).
   - Add its metadata (`key`, `name`, `description`, `available: true`) to `THEME_DEFINITIONS` and update `isValidThemeKey` in [themes.ts](../../../src/lib/portfolio/themes.ts).

2. **Build the Pure Theme Component (`src/components/themes/<key>/<Name>Theme.tsx`)**
   - Reference [MinimalTheme.tsx](../../../src/components/themes/minimal/MinimalTheme.tsx).
   - Accept `{ portfolio: PortfolioViewModel }`.
   - Honor `portfolio.sectionOrder` for both section ordering and `visible` flags, skipping sections with zero items.
   - Use `var(--portfolio-accent)` (injected by `ThemeRenderer`) for highlights, badges, and primary action buttons.
   - Render safe external links: `target="_blank" rel="noopener noreferrer"` for `http://`/`https://` URLs, and omit `target` for `mailto:` links.
   - Handle empty portfolios gracefully without layout collapse on mobile or desktop.

3. **Register in `ThemeRenderer`**
   - Dispatch `portfolio.themeKey` inside [ThemeRenderer.tsx](../../../src/components/themes/ThemeRenderer.tsx), keeping `MinimalTheme` as the safe fallback.

4. **Verify Separation, Tests & Build**
   - Confirm zero forbidden imports (`@/db`, `@/lib/supabase`, `@/server`) inside `src/components/themes/`.
   - Update [view-model.test.ts](../../../tests/unit/view-model.test.ts) to cover `resolveThemeKey('<new_key>')`.
   - Run:
     ```powershell
     pnpm next typegen; if ($LASTEXITCODE -eq 0) { pnpm typecheck }; if ($LASTEXITCODE -eq 0) { pnpm lint }; if ($LASTEXITCODE -eq 0) { pnpm test }; if ($LASTEXITCODE -eq 0) { pnpm build }
     ```
