---
description: Core project rules, architecture, domain invariants, and verification workflow for Karsa Barbershop (Laravel 13 + Inertia React).
---

# Project Rules — Karsa Barbershop (`jasa`)

## Tech Stack
- **Backend**: PHP 8.3+, Laravel 13, Inertia.js v3 (`inertiajs/inertia-laravel`), Laravel Fortify, Laravel Wayfinder, Pest v5, Larastan (PHPStan **level 7**), Laravel Pint (`laravel` preset).
- **Frontend**: React 19 (React Compiler enabled), TypeScript 5.7, `@inertiajs/react` v3, Tailwind CSS v4, shadcn/ui (`new-york`, Lucide icons), Sonner toasts, Vite Plus (`vp`).
- **Database**: MySQL in production/local `.env`, SQLite/configured test DB in PHPUnit/Pest.

## Architecture & Portals
1. **Public** (`/`, `/cek-jadwal`, `/cek-jadwal/ketersediaan`):
   - Landing page, booking/queue status lookup, real-time barber availability checker, and WhatsApp booking/reschedule links.
   - Controller: `App\Http\Controllers\PublicController`.
2. **Admin Panel** (`/admin/*`, middleware `['auth', 'role:admin']`):
   - Manage bookings (`Admin\BookingController`), barbers/kapster & accounts (`Admin\CatalogController`), and landing appearance/profile/theme/sections/gallery/testimonials (`Admin\AppearanceController`).
3. **Kapster Panel** (`/kapster/*`, middleware `['auth', 'role:kapster']`):
   - Kapster login (`Kapster\AuthController`) and personal schedule/task status updates (`Kapster\TaskController`).

## Core Domain Invariants
- **Roles & Access Control**:
  - Roles are `User::ROLE_ADMIN` (`admin`) and `User::ROLE_KAPSTER` (`kapster`), enforced by the `role` middleware (`App\Http\Middleware\EnsureUserRole`).
  - Guest redirects are configured in `bootstrap/app.php` (`/kapster*` → `kapster.login`, all others → `admin.login`).
  - A kapster may only view and update status for bookings assigned to their own `Barber` record.
- **Booking Rules**:
  - Valid statuses (`Booking::STATUSES`): `pending`, `confirmed`, `in_progress`, `completed`, `cancelled`.
  - Booking codes use `Booking::generateCode()` (`BRB-YYMMDD-XXXX`).
  - Phone numbers normalize to Indonesian `62...` format via `Booking::normalizePhone()`.
  - Prevent overlapping bookings for the same barber and reject bookings outside operating hours (`open_time`–`close_time`).
  - Public schedule lookup must mask customer names using `Booking::maskedCustomerName()`.
- **Site Settings & Media**:
  - Read and mutate site settings exclusively through `App\Services\SiteSettingsService` so cache (`SiteSettingsService::CACHE_KEY`) and fallbacks to `config/barber.php` stay consistent.
  - Uploaded images (barber photos, logo, hero, gallery) use the `public` storage disk.
- **Language**:
  - All user-facing UI text, flash messages, validation messages, WhatsApp templates, and page titles must be written in natural, concise **Bahasa Indonesia**.

## Quality & Verification Workflow
Before finishing any code change, run the relevant checks (or full CI check):
- **Full CI check**: `composer ci:check`
- **PHP formatting**: `composer lint` / `composer lint:check` (Laravel Pint)
- **PHP static analysis**: `composer types:check` (Larastan level 7)
- **Backend tests**: `php artisan test` (Pest v5)
- **Frontend lint & format**: `npm run check` / `npm run check:fix` (`vp check`)
- **Frontend typecheck**: `npm run types:check` (`tsc --noEmit`)

## Additional Modular Rules
- Backend conventions: `.agents/rules/laravel-backend.md`
- Frontend conventions: `.agents/rules/frontend-inertia-react.md`
