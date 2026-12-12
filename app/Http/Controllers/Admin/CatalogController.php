<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Barber;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class CatalogController extends Controller
{
    public function barbers(): Response
    {
        return Inertia::render('Admin/Barbers/Index', [
            'barbers' => Barber::withCount('bookings')->orderBy('id')->get(),
        ]);
    }

    public function storeBarber(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'role' => ['required', 'string', 'max:80'],
            'specialty' => ['nullable', 'string', 'max:160'],
            'experience' => ['required', 'string', 'max:40'],
            'work_days' => ['required', 'string', 'max:80'],
            'photo' => ['nullable', 'image', 'max:4096'],
        ]);

        $photoPath = $request->hasFile('photo')
            ? $request->file('photo')->store('landing/barbers', 'public')
            : null;

        Barber::create([
            'name' => $validated['name'],
            'role' => $validated['role'],
            'specialty' => $validated['specialty'] ?? null,
            'experience' => $validated['experience'],
            'work_days' => $validated['work_days'],
            'photo_path' => $photoPath,
        ]);

        return back()->with('success', 'Kapster baru berhasil ditambahkan.');
    }

    public function updateBarber(Request $request, Barber $barber): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'role' => ['required', 'string', 'max:80'],
            'specialty' => ['nullable', 'string', 'max:160'],
            'experience' => ['required', 'string', 'max:40'],
            'work_days' => ['required', 'string', 'max:80'],
            'photo' => ['nullable', 'image', 'max:4096'],
            'remove_photo' => ['nullable', 'boolean'],
        ]);

        $photoPath = $barber->photo_path;

        if ($request->boolean('remove_photo')) {
            $this->deleteStoredFile($photoPath);
            $photoPath = null;
        }

        if ($request->hasFile('photo')) {
            $this->deleteStoredFile($photoPath);
            $photoPath = $request->file('photo')->store('landing/barbers', 'public');
        }

        $barber->update([
            'name' => $validated['name'],
            'role' => $validated['role'],
            'specialty' => $validated['specialty'] ?? null,
            'experience' => $validated['experience'],
            'work_days' => $validated['work_days'],
            'photo_path' => $photoPath,
        ]);

        return back()->with('success', "Data kapster {$barber->name} berhasil diperbarui.");
    }

    public function toggleBarber(Barber $barber): RedirectResponse
    {
        $barber->update(['is_active' => ! $barber->is_active]);
        $state = $barber->is_active ? 'diaktifkan' : 'dinonaktifkan';

        return back()->with('success', "Kapster {$barber->name} berhasil {$state}.");
    }

    public function destroyBarber(Barber $barber): RedirectResponse
    {
        if ($barber->bookings()->exists()) {
            return back()->with('error', "Kapster {$barber->name} tidak dapat dihapus karena sudah memiliki riwayat booking. Gunakan tombol Nonaktifkan.");
        }

        $this->deleteStoredFile($barber->photo_path);
        $barber->delete();

        return back()->with('success', 'Kapster berhasil dihapus.');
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
