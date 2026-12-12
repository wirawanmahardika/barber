<?php

use App\Models\Barber;
use App\Models\User;
use App\Services\SiteSettingsService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

uses(RefreshDatabase::class);

test('admin can customize brand profile, theme preset, layout, and section visibility', function () {
    Storage::fake('public');
    $admin = User::factory()->create();

    $this->actingAs($admin)
        ->get(route('admin.appearance.index'))
        ->assertOk();

    $this->actingAs($admin)
        ->post(route('admin.appearance.profile'), [
            'name' => 'GENTZ',
            'full_name' => 'Gentz Modern Barbershop',
            'tagline' => 'Gaya Presisi Setiap Hari.',
            'description' => 'Barbershop nyaman dengan kapster profesional.',
            'whatsapp' => '628199998888',
            'address' => 'Jl. Sudirman No. 10, Bandung',
            'maps_url' => 'https://maps.google.com/?q=Bandung',
            'open_time' => '09:00',
            'close_time' => '22:00',
            'badge_text' => 'Buka Setiap Hari',
            'primary_cta_text' => 'Booking WA Sekarang',
            'secondary_cta_text' => 'Cek Antrean',
            'rating_value' => '5.0/5',
            'rating_label' => 'Rating Google',
            'logo' => UploadedFile::fake()->image('logo.png', 200, 200),
            'hero_image' => UploadedFile::fake()->image('hero.jpg', 1200, 600),
        ])
        ->assertRedirect();

    $this->actingAs($admin)
        ->put(route('admin.appearance.theme'), [
            'theme' => 'light',
            'hero_layout' => 'banner',
            'sections' => [
                'show_stats' => true,
                'show_booking_flow' => false,
                'show_barbers' => true,
                'show_gallery' => true,
                'show_testimonials' => false,
                'show_schedule_cta' => true,
            ],
        ])
        ->assertRedirect();

    $settings = app(SiteSettingsService::class)->all();

    expect($settings['profile']['name'])->toBe('GENTZ');
    expect($settings['profile']['full_name'])->toBe('Gentz Modern Barbershop');
    expect($settings['profile']['logo_path'])->not->toBeNull();
    expect($settings['profile']['hero_image_path'])->not->toBeNull();
    expect($settings['hero']['layout'])->toBe('banner');
    expect($settings['appearance']['theme'])->toBe('light');
    expect($settings['appearance']['sections']['show_booking_flow'])->toBeFalse();
    expect($settings['appearance']['sections']['show_testimonials'])->toBeFalse();

    Storage::disk('public')->assertExists($settings['profile']['logo_path']);
    Storage::disk('public')->assertExists($settings['profile']['hero_image_path']);

    $this->get(route('home'))->assertOk();
});

test('admin can manage gallery items, testimonials, and reset defaults', function () {
    Storage::fake('public');
    $admin = User::factory()->create();

    $this->actingAs($admin)
        ->post(route('admin.appearance.gallery.store'), [
            'title' => 'Burst Fade',
            'category' => 'Modern Cut',
            'duration' => '45 mnt',
            'caption' => 'Potongan modern dengan gradasi melingkar di telinga.',
            'image' => UploadedFile::fake()->image('burst.jpg', 800, 600),
        ])
        ->assertRedirect();

    $gallery = app(SiteSettingsService::class)->gallery();
    $addedGallery = collect($gallery)->firstWhere('title', 'Burst Fade');
    expect($addedGallery)->not->toBeNull();
    Storage::disk('public')->assertExists($addedGallery['image_path']);

    $this->actingAs($admin)
        ->delete(route('admin.appearance.gallery.destroy', $addedGallery['id']))
        ->assertRedirect();

    Storage::disk('public')->assertMissing($addedGallery['image_path']);

    $this->actingAs($admin)
        ->post(route('admin.appearance.testimonials.store'), [
            'name' => 'Fajar Pratama',
            'role' => 'Desainer',
            'quote' => 'Pelayanan cepat dan potongan selalu pas.',
            'rating' => 5,
        ])
        ->assertRedirect();

    $testimonials = app(SiteSettingsService::class)->testimonials();
    $addedTestimonial = collect($testimonials)->firstWhere('name', 'Fajar Pratama');
    expect($addedTestimonial)->not->toBeNull();

    $this->actingAs($admin)
        ->post(route('admin.appearance.reset'))
        ->assertRedirect();

    $resetSettings = app(SiteSettingsService::class)->all();
    expect($resetSettings['appearance']['theme'])->toBe('dark');
    expect($resetSettings['profile']['name'])->toBe(config('barber.name'));
});

test('admin can upload and remove barber photo and customize section headings', function () {
    Storage::fake('public');
    $admin = User::factory()->create();

    $this->actingAs($admin)
        ->post(route('admin.barbers.store'), [
            'name' => 'Rendi Putra',
            'role' => 'Master Barber',
            'specialty' => 'Skin Fade',
            'experience' => '6 Tahun',
            'work_days' => 'Senin - Minggu',
            'photo' => UploadedFile::fake()->image('rendi.jpg', 600, 600),
        ])
        ->assertRedirect();

    $barber = Barber::where('name', 'Rendi Putra')->firstOrFail();
    expect($barber->photo_path)->not->toBeNull();
    expect($barber->photo_url)->not->toBeNull();
    Storage::disk('public')->assertExists($barber->photo_path);

    $oldPath = $barber->photo_path;

    $this->actingAs($admin)
        ->put(route('admin.barbers.update', $barber), [
            'name' => 'Rendi Putra',
            'role' => 'Head Barber',
            'specialty' => 'Skin Fade & Taper',
            'experience' => '7 Tahun',
            'work_days' => 'Senin - Sabtu',
            'remove_photo' => true,
        ])
        ->assertRedirect();

    $barber->refresh();
    expect($barber->photo_path)->toBeNull();
    Storage::disk('public')->assertMissing($oldPath);

    $this->actingAs($admin)
        ->put(route('admin.appearance.sections'), [
            'barbers_eyebrow' => 'Tim Profesional',
            'barbers_title' => 'Kapster Andalan Kami',
            'barbers_subtitle' => 'Pilih kapster sesuai gaya rambut favorit Anda.',
            'gallery_eyebrow' => 'Katalog Model',
            'gallery_title' => 'Inspirasi Potongan Rambut',
            'gallery_subtitle' => 'Referensi gaya terbaik dari kursi cukur kami.',
        ])
        ->assertRedirect();

    $sectionCopy = app(SiteSettingsService::class)->sectionCopy();
    expect($sectionCopy['barbers_title'])->toBe('Kapster Andalan Kami');
    expect($sectionCopy['gallery_title'])->toBe('Inspirasi Potongan Rambut');
});
