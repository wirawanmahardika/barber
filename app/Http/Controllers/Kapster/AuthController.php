<?php

namespace App\Http\Controllers\Kapster;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class AuthController extends Controller
{
    public function showLogin(): Response|RedirectResponse
    {
        if (Auth::check()) {
            return Auth::user()?->isKapster()
                ? redirect()->route('kapster.tasks.index')
                : redirect()->route('admin.bookings.index');
        }

        return Inertia::render('Kapster/Login');
    }

    public function login(Request $request): RedirectResponse
    {
        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        if (Auth::attempt($credentials, $request->boolean('remember'))) {
            $request->session()->regenerate();

            $user = Auth::user();

            if ($user?->isAdmin()) {
                return redirect()
                    ->route('admin.bookings.index')
                    ->with('info', 'Anda masuk menggunakan akun Admin.');
            }

            return redirect()
                ->intended(route('kapster.tasks.index'))
                ->with('success', 'Selamat datang di Panel Kapster.');
        }

        return back()
            ->withErrors(['email' => 'Email atau password tidak sesuai.'])
            ->onlyInput('email');
    }

    public function logout(Request $request): RedirectResponse
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()
            ->route('home')
            ->with('info', 'Anda telah keluar dari Panel Kapster.');
    }
}
