<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserRole
{
    public function handle(Request $request, Closure $next, string $role): Response
    {
        $user = $request->user();

        if (! $user) {
            return redirect()->route($role === 'kapster' ? 'kapster.login' : 'admin.login');
        }

        $hasRole = match ($role) {
            'admin' => $user->isAdmin(),
            'kapster' => $user->isKapster(),
            default => false,
        };

        if (! $hasRole) {
            if ($request->expectsJson() || ! $request->isMethod('GET')) {
                abort(403, 'Anda tidak memiliki akses ke halaman ini.');
            }

            if ($user->isKapster()) {
                return redirect()
                    ->route('kapster.tasks.index')
                    ->with('info', 'Anda dialihkan ke Panel Kapster.');
            }

            if ($user->isAdmin()) {
                return redirect()
                    ->route('admin.bookings.index')
                    ->with('info', 'Anda dialihkan ke Admin Panel.');
            }

            abort(403, 'Anda tidak memiliki akses ke halaman ini.');
        }

        return $next($request);
    }
}
