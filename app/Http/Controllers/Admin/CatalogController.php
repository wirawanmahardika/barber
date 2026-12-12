<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Barber;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class CatalogController extends Controller
{
    public function barbers(): Response
    {
        return Inertia::render('Admin/Barbers/Index', [
            'barbers' => Barber::with('user:id,email')
                ->withCount('bookings')
                ->orderBy('id')
                ->get()
                ->map(function (Barber $barber): array {
                    return [
                        ...$barber->toArray(),
                        'login_email' => $barber->user?->email,
                    ];
                }),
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
            'email' => ['nullable', 'email', 'max:255', Rule::unique('users', 'email')],
            'password' => ['nullable', 'required_with:email', 'string', 'min:6', 'max:100'],
        ]);

        $photoPath = $request->hasFile('photo')
            ? $request->file('photo')->store('landing/barbers', 'public')
            : null;

        $userId = null;
        if (! empty($validated['email'])) {
            $user = User::create([
                'name' => $validated['name'],
                'email' => $validated['email'],
                'password' => Hash::make($validated['password']),
                'role' => User::ROLE_KAPSTER,
                'email_verified_at' => now(),
            ]);
            $userId = $user->id;
        }

        Barber::create([
            'user_id' => $userId,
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
            'email' => [
                'nullable',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($barber->user_id),
            ],
            'password' => [
                'nullable',
                Rule::requiredIf(fn () => ! empty($request->input('email')) && $barber->user_id === null),
                'string',
                'min:6',
                'max:100',
            ],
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

        $userId = $barber->user_id;
        if (! empty($validated['email'])) {
            if ($barber->user) {
                $userData = [
                    'name' => $validated['name'],
                    'email' => $validated['email'],
                    'role' => User::ROLE_KAPSTER,
                ];
                if (! empty($validated['password'])) {
                    $userData['password'] = Hash::make($validated['password']);
                }
                $barber->user->update($userData);
            } else {
                $user = User::create([
                    'name' => $validated['name'],
                    'email' => $validated['email'],
                    'password' => Hash::make($validated['password']),
                    'role' => User::ROLE_KAPSTER,
                    'email_verified_at' => now(),
                ]);
                $userId = $user->id;
            }
        }

        $barber->update([
            'user_id' => $userId,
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

        $linkedUser = $barber->user;
        $this->deleteStoredFile($barber->photo_path);
        $barber->delete();

        if ($linkedUser && $linkedUser->isKapster()) {
            $linkedUser->delete();
        }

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
