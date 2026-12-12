<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Barber;
use App\Services\SiteSettingsService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class AppearanceController extends Controller
{
    public function __construct(
        private readonly SiteSettingsService $settings
    ) {}

    public function index(): Response
    {
        $all = $this->settings->all();

        return Inertia::render('Admin/Appearance/Index', [
            'profile' => $all['profile'],
            'hero' => $all['hero'],
            'appearance' => $all['appearance'],
            'sectionCopy' => $all['section_copy'],
            'barbers' => Barber::withCount('bookings')->orderBy('id')->get(),
            'gallery' => $all['gallery'],
            'testimonials' => $all['testimonials'],
        ]);
    }

    public function updateSectionCopy(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'barbers_eyebrow' => ['nullable', 'string', 'max:80'],
            'barbers_title' => ['required', 'string', 'max:120'],
            'barbers_subtitle' => ['nullable', 'string', 'max:240'],
            'gallery_eyebrow' => ['nullable', 'string', 'max:80'],
            'gallery_title' => ['required', 'string', 'max:120'],
            'gallery_subtitle' => ['nullable', 'string', 'max:240'],
        ]);

        $this->settings->set('section_copy', [
            'barbers_eyebrow' => (string) ($validated['barbers_eyebrow'] ?? ''),
            'barbers_title' => $validated['barbers_title'],
            'barbers_subtitle' => (string) ($validated['barbers_subtitle'] ?? ''),
            'gallery_eyebrow' => (string) ($validated['gallery_eyebrow'] ?? ''),
            'gallery_title' => $validated['gallery_title'],
            'gallery_subtitle' => (string) ($validated['gallery_subtitle'] ?? ''),
        ]);

        return back()->with('success', 'Judul & teks section berhasil diperbarui.');
    }

    public function updateProfile(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:40'],
            'full_name' => ['required', 'string', 'max:120'],
            'tagline' => ['required', 'string', 'max:160'],
            'description' => ['required', 'string', 'max:500'],
            'whatsapp' => ['required', 'string', 'max:30'],
            'address' => ['required', 'string', 'max:255'],
            'maps_url' => ['nullable', 'url', 'max:500'],
            'open_time' => ['required', 'date_format:H:i'],
            'close_time' => ['required', 'date_format:H:i', 'after:open_time'],
            'badge_text' => ['nullable', 'string', 'max:120'],
            'primary_cta_text' => ['required', 'string', 'max:80'],
            'secondary_cta_text' => ['required', 'string', 'max:80'],
            'rating_value' => ['required', 'string', 'max:20'],
            'rating_label' => ['required', 'string', 'max:40'],
            'logo' => ['nullable', 'image', 'max:2048'],
            'remove_logo' => ['nullable', 'boolean'],
            'hero_image' => ['nullable', 'image', 'max:4096'],
            'remove_hero_image' => ['nullable', 'boolean'],
        ]);

        $currentProfile = $this->settings->profile();
        $currentHero = $this->settings->hero();

        $logoPath = $currentProfile['logo_path'] ?? null;
        if ($request->boolean('remove_logo')) {
            $this->deleteStoredFile($logoPath);
            $logoPath = null;
        }
        if ($request->hasFile('logo')) {
            $this->deleteStoredFile($logoPath);
            $logoPath = $request->file('logo')->store('landing/brand', 'public');
        }

        $heroImagePath = $currentProfile['hero_image_path'] ?? null;
        if ($request->boolean('remove_hero_image')) {
            $this->deleteStoredFile($heroImagePath);
            $heroImagePath = null;
        }
        if ($request->hasFile('hero_image')) {
            $this->deleteStoredFile($heroImagePath);
            $heroImagePath = $request->file('hero_image')->store('landing/hero', 'public');
        }

        $this->settings->set('profile', [
            'name' => $validated['name'],
            'full_name' => $validated['full_name'],
            'tagline' => $validated['tagline'],
            'description' => $validated['description'],
            'whatsapp' => $validated['whatsapp'],
            'address' => $validated['address'],
            'maps_url' => $validated['maps_url'] ?? '',
            'open_time' => $validated['open_time'],
            'close_time' => $validated['close_time'],
            'logo_path' => $logoPath,
            'hero_image_path' => $heroImagePath,
        ]);

        $this->settings->set('hero', [
            'badge_text' => (string) ($validated['badge_text'] ?? ''),
            'primary_cta_text' => $validated['primary_cta_text'],
            'secondary_cta_text' => $validated['secondary_cta_text'],
            'rating_value' => $validated['rating_value'],
            'rating_label' => $validated['rating_label'],
            'layout' => $currentHero['layout'] ?? 'split',
        ]);

        return back()->with('success', 'Profil brand & konten hero berhasil diperbarui.');
    }

    public function updateTheme(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'theme' => ['required', 'string', Rule::in(SiteSettingsService::THEMES)],
            'hero_layout' => ['required', 'string', Rule::in(SiteSettingsService::HERO_LAYOUTS)],
            'sections' => ['required', 'array'],
            'sections.show_stats' => ['required', 'boolean'],
            'sections.show_booking_flow' => ['required', 'boolean'],
            'sections.show_barbers' => ['required', 'boolean'],
            'sections.show_gallery' => ['required', 'boolean'],
            'sections.show_testimonials' => ['required', 'boolean'],
            'sections.show_schedule_cta' => ['required', 'boolean'],
        ]);

        $currentHero = $this->settings->hero();
        $currentHero['layout'] = $validated['hero_layout'];

        $this->settings->set('hero', $currentHero);
        $this->settings->set('appearance', [
            'theme' => $validated['theme'],
            'sections' => [
                'show_stats' => (bool) $validated['sections']['show_stats'],
                'show_booking_flow' => (bool) $validated['sections']['show_booking_flow'],
                'show_barbers' => (bool) $validated['sections']['show_barbers'],
                'show_gallery' => (bool) $validated['sections']['show_gallery'],
                'show_testimonials' => (bool) $validated['sections']['show_testimonials'],
                'show_schedule_cta' => (bool) $validated['sections']['show_schedule_cta'],
            ],
        ]);

        return back()->with('success', 'Tema & tata letak landing page berhasil disimpan.');
    }

    public function storeGallery(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:100'],
            'category' => ['required', 'string', 'max:60'],
            'duration' => ['required', 'string', 'max:30'],
            'caption' => ['required', 'string', 'max:240'],
            'image' => ['nullable', 'image', 'max:4096'],
        ]);

        $imagePath = $request->hasFile('image')
            ? $request->file('image')->store('landing/gallery', 'public')
            : null;

        $items = $this->stripGalleryUrls($this->settings->gallery());
        $items[] = [
            'id' => (string) Str::uuid(),
            'title' => $validated['title'],
            'category' => $validated['category'],
            'duration' => $validated['duration'],
            'caption' => $validated['caption'],
            'image_path' => $imagePath,
        ];

        $this->settings->set('gallery', $items);

        return back()->with('success', 'Item galeri berhasil ditambahkan.');
    }

    public function updateGallery(Request $request, string $id): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:100'],
            'category' => ['required', 'string', 'max:60'],
            'duration' => ['required', 'string', 'max:30'],
            'caption' => ['required', 'string', 'max:240'],
            'image' => ['nullable', 'image', 'max:4096'],
            'remove_image' => ['nullable', 'boolean'],
        ]);

        $items = $this->stripGalleryUrls($this->settings->gallery());
        $found = false;

        foreach ($items as &$item) {
            if ($item['id'] !== $id) {
                continue;
            }

            $found = true;
            $imagePath = $item['image_path'] ?? null;

            if ($request->boolean('remove_image')) {
                $this->deleteStoredFile($imagePath);
                $imagePath = null;
            }
            if ($request->hasFile('image')) {
                $this->deleteStoredFile($imagePath);
                $imagePath = $request->file('image')->store('landing/gallery', 'public');
            }

            $item['title'] = $validated['title'];
            $item['category'] = $validated['category'];
            $item['duration'] = $validated['duration'];
            $item['caption'] = $validated['caption'];
            $item['image_path'] = $imagePath;
            break;
        }
        unset($item);

        if (! $found) {
            return back()->with('error', 'Item galeri tidak ditemukan.');
        }

        $this->settings->set('gallery', $items);

        return back()->with('success', 'Item galeri berhasil diperbarui.');
    }

    public function destroyGallery(string $id): RedirectResponse
    {
        $items = $this->stripGalleryUrls($this->settings->gallery());
        $remaining = [];
        $deleted = false;

        foreach ($items as $item) {
            if ($item['id'] === $id) {
                $this->deleteStoredFile($item['image_path'] ?? null);
                $deleted = true;

                continue;
            }
            $remaining[] = $item;
        }

        if (! $deleted) {
            return back()->with('error', 'Item galeri tidak ditemukan.');
        }

        $this->settings->set('gallery', $remaining);

        return back()->with('success', 'Item galeri berhasil dihapus.');
    }

    public function storeTestimonial(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:80'],
            'role' => ['required', 'string', 'max:80'],
            'quote' => ['required', 'string', 'max:360'],
            'rating' => ['required', 'integer', 'min:1', 'max:5'],
        ]);

        $items = $this->settings->testimonials();
        $items[] = [
            'id' => (string) Str::uuid(),
            'name' => $validated['name'],
            'role' => $validated['role'],
            'quote' => $validated['quote'],
            'rating' => (int) $validated['rating'],
        ];

        $this->settings->set('testimonials', $items);

        return back()->with('success', 'Testimoni berhasil ditambahkan.');
    }

    public function updateTestimonial(Request $request, string $id): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:80'],
            'role' => ['required', 'string', 'max:80'],
            'quote' => ['required', 'string', 'max:360'],
            'rating' => ['required', 'integer', 'min:1', 'max:5'],
        ]);

        $items = $this->settings->testimonials();
        $found = false;

        foreach ($items as &$item) {
            if ($item['id'] !== $id) {
                continue;
            }

            $found = true;
            $item['name'] = $validated['name'];
            $item['role'] = $validated['role'];
            $item['quote'] = $validated['quote'];
            $item['rating'] = (int) $validated['rating'];
            break;
        }
        unset($item);

        if (! $found) {
            return back()->with('error', 'Testimoni tidak ditemukan.');
        }

        $this->settings->set('testimonials', $items);

        return back()->with('success', 'Testimoni berhasil diperbarui.');
    }

    public function destroyTestimonial(string $id): RedirectResponse
    {
        $items = $this->settings->testimonials();
        $remaining = array_values(array_filter($items, fn (array $item) => $item['id'] !== $id));

        if (count($remaining) === count($items)) {
            return back()->with('error', 'Testimoni tidak ditemukan.');
        }

        $this->settings->set('testimonials', $remaining);

        return back()->with('success', 'Testimoni berhasil dihapus.');
    }

    public function reset(): RedirectResponse
    {
        $currentProfile = $this->settings->profile();
        $this->deleteStoredFile($currentProfile['logo_path'] ?? null);
        $this->deleteStoredFile($currentProfile['hero_image_path'] ?? null);

        foreach ($this->settings->gallery() as $item) {
            $this->deleteStoredFile($item['image_path'] ?? null);
        }

        $this->settings->resetAll();

        return back()->with('success', 'Tampilan landing page berhasil dikembalikan ke pengaturan awal.');
    }

    /**
     * @param  array<int, array<string, mixed>>  $items
     * @return array<int, array<string, mixed>>
     */
    private function stripGalleryUrls(array $items): array
    {
        return array_map(fn (array $item) => [
            'id' => (string) $item['id'],
            'title' => (string) $item['title'],
            'category' => (string) $item['category'],
            'duration' => (string) $item['duration'],
            'caption' => (string) $item['caption'],
            'image_path' => $item['image_path'] ?? null,
        ], $items);
    }

    private function deleteStoredFile(?string $path): void
    {
        if (! $path || ! str_starts_with($path, 'landing/')) {
            return;
        }

        if (Storage::disk('public')->exists($path)) {
            Storage::disk('public')->delete($path);
        }
    }
}
