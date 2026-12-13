---
description: Frontend coding standards for Inertia v3, React 19, TypeScript, Vite Plus, Tailwind CSS v4, and dual-theme UI.
---

# Frontend Rules (Inertia v3 + React 19 + Tailwind CSS v4)

## Inertia & React 19
- Use `@inertiajs/react` v3 primitives (`<Form>`, `<Link>`, `router`, `usePage<SharedProps>()`, `<Head>`).
- React Compiler is enabled in `vite.config.ts` (`react({ compiler: true })`): follow the Rules of React strictly and avoid unnecessary manual `useMemo` / `useCallback`.
- Keep TypeScript strict and error-free (`npm run types:check`). Define shared domain types in `resources/js/types/barber.ts`.
- Use path aliases (`@/components`, `@/hooks`, `@/lib`, `@/types`) consistently.

## Generated Files (Do Not Edit Manually)
- Never hand-edit Wayfinder-generated files in:
  - `resources/js/actions/**`
  - `resources/js/routes/**`
  - `resources/js/wayfinder/**`
- Leave `resources/js/components/ui/*` aligned with shadcn/ui (`new-york` style, Lucide icons).

## Linting & Formatting (Vite Plus)
- `npm run check` (`vp check`) enforces `denyWarnings: true` and `typeAware: true` — treat warnings as errors.
- Follow `vite.config.ts` formatting rules (4-space indentation, single quotes, semicolons, 80-char print width, Tailwind class sorting for `clsx`/`cn`/`cva`). Run `npm run check:fix` after edits.

## Tailwind CSS v4 & Dual-Theme System
- Always use Tailwind CSS v4 canonical utility classes (`bg-linear-to-*`, spacing scale tokens instead of arbitrary `px` values, `size-*`, `shrink-0`, `wrap-break-word`, bare aspect fractions like `aspect-4/3`).
- **Public pages** wrap content in `.landing-theme` with `data-theme="dark" | "light"` and use `--lp-*` CSS variables defined in `resources/css/app.css`. Do not hardcode dark-only colors on public landing sections.
- **Admin & Kapster panels** use `.admin-shell` with `data-admin-theme="dark" | "light"` (managed by `useAdminTheme` in `resources/js/hooks/use-barber-theme.ts`). Verify that new surfaces, borders, modals, and status badges remain legible in both dark and light modes.
- Keep layouts mobile-friendly (responsive navigation, bottom mobile bar spacing in `AdminLayout`, readable forms and tables on small screens).
