---
description: Backend coding standards for Laravel 13, PHP 8.3, Larastan level 7, Pint, and Pest v5 tests.
---

# Laravel Backend Rules

## PHP & Larastan (Level 7)
- Target PHP 8.3+ with explicit parameter types, return types, and typed properties.
- Code in `app/`, `bootstrap/app.php`, `config/`, `database/`, and `routes/` must pass **PHPStan / Larastan level 7** (`composer types:check`) with zero errors.
- Add accurate PHPDoc annotations (`@property`, `@return array<string, mixed>`, `@use HasFactory<...>`) when Eloquent magic properties or arrays need type narrowing.
- Format all PHP files with Laravel Pint (`composer lint`) using the `laravel` preset (`pint.json`).

## Laravel 13 Conventions
- Register middleware, aliases, guest redirects, and exception handling in `bootstrap/app.php` (no legacy `Kernel.php`).
- Define model casts via `protected function casts(): array` and accessors via `Illuminate\Database\Eloquent\Casts\Attribute`.
- Keep controllers thin and focused by domain (`PublicController`, `Admin\*`, `Kapster\*`).
- Always validate request payloads explicitly and return Indonesian user-facing error/flash messages (`success`, `error`, `info`).

## Inertia Shared Data Contract
- Global shared props are defined in `App\Http\Middleware\HandleInertiaRequests::share()` (`name`, `auth.user`, `barber`, `landing`, `flash`).
- Whenever you add, rename, or change a shared prop or page prop shape, update the corresponding TypeScript types in `resources/js/types/barber.ts`.

## Database & Storage
- Never modify existing executed migrations; add a new migration for schema changes.
- When handling uploaded files on the `public` disk, clean up replaced/deleted local files safely and preserve external URLs (`http://`, `https://`, `/`).
- Always invalidate or update settings via `App\Services\SiteSettingsService` instead of querying `SiteSetting` directly from controllers.

## Testing (Pest v5)
- Write feature tests in `tests/Feature/` and unit tests in `tests/Unit/` using Pest v5 syntax (`test(...)`, `expect(...)`).
- Include `uses(RefreshDatabase::class);` in feature tests that interact with the database.
- Cover authorization boundaries (guest, `admin`, `kapster`), validation failures (double-booking, outside operating hours), and happy paths when adding or modifying features.
