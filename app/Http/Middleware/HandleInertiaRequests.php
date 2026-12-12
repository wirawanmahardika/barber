<?php

namespace App\Http\Middleware;

use App\Services\SiteSettingsService;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    public function __construct(
        private readonly SiteSettingsService $siteSettings
    ) {}

    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $settings = $this->siteSettings->all();
        $profile = $settings['profile'];

        return [
            ...parent::share($request),
            'name' => $profile['full_name'] ?: config('app.name'),
            'auth' => [
                'user' => $request->user() ? [
                    'id' => $request->user()->id,
                    'name' => $request->user()->name,
                    'email' => $request->user()->email,
                    'role' => $request->user()->role ?? 'admin',
                    'barber_id' => $request->user()->barber?->id,
                ] : null,
            ],
            'barber' => [
                'name' => $profile['name'],
                'full_name' => $profile['full_name'],
                'tagline' => $profile['tagline'],
                'description' => $profile['description'],
                'whatsapp' => $profile['whatsapp'],
                'address' => $profile['address'],
                'maps_url' => $profile['maps_url'],
                'open_time' => $profile['open_time'],
                'close_time' => $profile['close_time'],
                'logo_url' => $profile['logo_url'],
                'hero_image_url' => $profile['hero_image_url'],
            ],
            'landing' => [
                'hero' => $settings['hero'],
                'appearance' => $settings['appearance'],
                'section_copy' => $settings['section_copy'],
            ],
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
                'info' => fn () => $request->session()->get('info'),
            ],
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
        ];
    }
}
