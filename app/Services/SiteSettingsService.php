<?php

namespace App\Services;

use App\Models\SiteSetting;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class SiteSettingsService
{
    public const CACHE_KEY = 'site_settings.resolved.v1';

    public const THEMES = [
        'dark',
        'light',
    ];

    public const HERO_LAYOUTS = [
        'split',
        'banner',
    ];

    /**
     * @return array<string, mixed>
     */
    public function all(): array
    {
        return Cache::remember(self::CACHE_KEY, now()->addHours(6), function (): array {
            $defaults = $this->defaults();

            if (! $this->tableExists()) {
                return $this->hydrateMediaUrls($defaults);
            }

            $stored = SiteSetting::query()
                ->pluck('value', 'key')
                ->all();

            $merged = [
                'profile' => array_merge($defaults['profile'], is_array($stored['profile'] ?? null) ? $stored['profile'] : []),
                'hero' => array_merge($defaults['hero'], is_array($stored['hero'] ?? null) ? $stored['hero'] : []),
                'appearance' => [
                    'theme' => $this->normalizeTheme($stored['appearance']['theme'] ?? null, $defaults['appearance']['theme']),
                    'sections' => array_merge(
                        $defaults['appearance']['sections'],
                        is_array($stored['appearance']['sections'] ?? null) ? $stored['appearance']['sections'] : []
                    ),
                ],
                'section_copy' => array_merge(
                    $defaults['section_copy'],
                    is_array($stored['section_copy'] ?? null) ? $stored['section_copy'] : []
                ),
                'gallery' => array_key_exists('gallery', $stored) && is_array($stored['gallery'])
                    ? array_values($stored['gallery'])
                    : $defaults['gallery'],
                'testimonials' => array_key_exists('testimonials', $stored) && is_array($stored['testimonials'])
                    ? array_values($stored['testimonials'])
                    : $defaults['testimonials'],
            ];

            return $this->hydrateMediaUrls($merged);
        });
    }

    /**
     * @return array<string, mixed>
     */
    public function profile(): array
    {
        return $this->all()['profile'];
    }

    /**
     * @return array<string, mixed>
     */
    public function hero(): array
    {
        return $this->all()['hero'];
    }

    /**
     * @return array<string, mixed>
     */
    public function appearance(): array
    {
        return $this->all()['appearance'];
    }

    /**
     * @return array<string, string>
     */
    public function sectionCopy(): array
    {
        return $this->all()['section_copy'];
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    public function gallery(): array
    {
        return $this->all()['gallery'];
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    public function testimonials(): array
    {
        return $this->all()['testimonials'];
    }

    /**
     * @param  array<string, mixed>|array<int, mixed>  $value
     */
    public function set(string $key, array $value): void
    {
        SiteSetting::updateOrCreate(
            ['key' => $key],
            ['value' => $value]
        );

        $this->clearCache();
    }

    public function resetAll(): void
    {
        if ($this->tableExists()) {
            SiteSetting::query()->delete();
        }

        $this->clearCache();
    }

    public function clearCache(): void
    {
        Cache::forget(self::CACHE_KEY);
    }

    /**
     * @return array<string, mixed>
     */
    public function defaults(): array
    {
        $gallery = collect(config('barber.gallery', []))
            ->values()
            ->map(fn (array $item, int $index) => [
                'id' => 'default-gallery-'.($index + 1),
                'title' => (string) ($item['title'] ?? ''),
                'category' => (string) ($item['category'] ?? ''),
                'duration' => (string) ($item['duration'] ?? ''),
                'caption' => (string) ($item['caption'] ?? ''),
                'image_path' => null,
            ])
            ->all();

        $testimonials = collect(config('barber.testimonials', []))
            ->values()
            ->map(fn (array $item, int $index) => [
                'id' => 'default-testimonial-'.($index + 1),
                'name' => (string) ($item['name'] ?? ''),
                'role' => (string) ($item['role'] ?? ''),
                'quote' => (string) ($item['quote'] ?? ''),
                'rating' => (int) ($item['rating'] ?? 5),
            ])
            ->all();

        return [
            'profile' => [
                'name' => (string) config('barber.name', 'KARSA'),
                'full_name' => (string) config('barber.full_name', "Karsa Gentleman's Barbershop"),
                'tagline' => (string) config('barber.tagline', 'Presisi Klasik, Jadwal Teratur.'),
                'description' => (string) config('barber.description', ''),
                'whatsapp' => (string) config('barber.whatsapp', '6281234567890'),
                'address' => (string) config('barber.address', ''),
                'maps_url' => (string) config('barber.maps_url', ''),
                'open_time' => (string) config('barber.open_time', '10:00'),
                'close_time' => (string) config('barber.close_time', '21:00'),
                'logo_path' => null,
                'hero_image_path' => null,
            ],
            'hero' => [
                'badge_text' => 'Jadwal Teratur · Konsultasi Gaya di Tempat',
                'primary_cta_text' => 'Pesan Jadwal via WhatsApp',
                'secondary_cta_text' => 'Cek Jadwal Cukur Saya',
                'rating_value' => '4.9/5',
                'rating_label' => 'Rating Klien',
                'layout' => 'split',
            ],
            'appearance' => [
                'theme' => 'dark',
                'sections' => [
                    'show_stats' => true,
                    'show_booking_flow' => true,
                    'show_barbers' => true,
                    'show_gallery' => true,
                    'show_testimonials' => true,
                    'show_schedule_cta' => true,
                ],
            ],
            'section_copy' => [
                'barbers_eyebrow' => 'Master Craftsmen',
                'barbers_title' => 'Pilih Kapster Favorit Anda',
                'barbers_subtitle' => 'Klik kapster di bawah untuk langsung memesan jadwal dengannya via WhatsApp.',
                'gallery_eyebrow' => 'Signature Styles',
                'gallery_title' => 'Inspirasi Gaya & Testimoni',
                'gallery_subtitle' => 'Lihat berbagai model potongan rambut pilihan kami sebelum menentukan gaya di tempat.',
            ],
            'gallery' => $gallery,
            'testimonials' => $testimonials,
        ];
    }

    /**
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    private function hydrateMediaUrls(array $data): array
    {
        $data['profile']['logo_url'] = $this->resolvePublicUrl($data['profile']['logo_path'] ?? null);
        $data['profile']['hero_image_url'] = $this->resolvePublicUrl($data['profile']['hero_image_path'] ?? null);

        $data['gallery'] = array_map(function (array $item): array {
            $item['id'] = (string) ($item['id'] ?? Str::uuid()->toString());
            $item['image_path'] = $item['image_path'] ?? null;
            $item['image_url'] = $this->resolvePublicUrl($item['image_path']);

            return $item;
        }, $data['gallery']);

        $data['testimonials'] = array_map(function (array $item): array {
            $item['id'] = (string) ($item['id'] ?? Str::uuid()->toString());
            $item['rating'] = max(1, min(5, (int) ($item['rating'] ?? 5)));

            return $item;
        }, $data['testimonials']);

        return $data;
    }

    private function resolvePublicUrl(?string $path): ?string
    {
        if (! $path) {
            return null;
        }

        if (str_starts_with($path, 'http://') || str_starts_with($path, 'https://') || str_starts_with($path, '/')) {
            return $path;
        }

        return Storage::disk('public')->url($path);
    }

    private function normalizeTheme(mixed $theme, string $default): string
    {
        if (! is_string($theme)) {
            return $default;
        }

        if ($theme === 'clean-light') {
            return 'light';
        }

        if (in_array($theme, self::THEMES, true)) {
            return $theme;
        }

        return $default;
    }

    private function tableExists(): bool
    {
        try {
            return Schema::hasTable('site_settings');
        } catch (\Throwable) {
            return false;
        }
    }
}
