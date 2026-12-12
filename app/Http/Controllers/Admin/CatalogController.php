<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Barber;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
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
        ]);

        Barber::create($validated);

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
        ]);

        $barber->update($validated);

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

        $barber->delete();

        return back()->with('success', 'Kapster berhasil dihapus.');
    }
}
