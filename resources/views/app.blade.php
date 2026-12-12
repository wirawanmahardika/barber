<!DOCTYPE html>
<html lang="id" class="dark">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">

        <style>
            html {
                background-color: #09090b;
                color-scheme: dark;
            }
        </style>

        @php
            $brandLogoUrl = null;
            try {
                $brandLogoUrl = app(\App\Services\SiteSettingsService::class)->all()['profile']['logo_url'] ?? null;
            } catch (\Throwable) {
                $brandLogoUrl = null;
            }
        @endphp

        @if ($brandLogoUrl)
            <link rel="icon" href="{{ $brandLogoUrl }}">
            <link rel="apple-touch-icon" href="{{ $brandLogoUrl }}">
        @else
            <link rel="icon" href="/favicon.ico" sizes="any">
            <link rel="icon" href="/favicon.svg" type="image/svg+xml">
        @endif
        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;1,600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">

        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.tsx', "resources/js/pages/{$page['component']}.tsx"])
        <x-inertia::head>
            <title>{{ config('barber.full_name', 'Karsa Gentleman\'s Barbershop') }}</title>
        </x-inertia::head>
    </head>
    <body class="min-h-screen bg-zinc-950 font-sans text-stone-100 antialiased selection:bg-amber-500 selection:text-zinc-950">
        <x-inertia::app />
    </body>
</html>
