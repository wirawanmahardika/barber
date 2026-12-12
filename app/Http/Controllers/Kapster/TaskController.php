<?php

namespace App\Http\Controllers\Kapster;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use Carbon\Carbon;
use Carbon\CarbonInterface;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class TaskController extends Controller
{
    private const ALLOWED_STATUSES = ['confirmed', 'in_progress', 'completed'];

    public function index(Request $request): Response
    {
        $user = $request->user();
        $barber = $user?->barber;

        abort_unless($barber !== null, 403, 'Akun Anda belum terhubung dengan profil kapster.');

        $dateParam = (string) $request->query('date', '');
        $selectedDate = $this->parseDate($dateParam);
        $status = (string) $request->query('status', '');
        $search = trim((string) $request->query('search', ''));

        $dayTasks = Booking::with(['barber:id,name'])
            ->where('barber_id', $barber->id)
            ->whereDate('booking_date', $selectedDate->toDateString())
            ->when($status !== '', fn ($q) => $q->where('status', $status))
            ->when($search !== '', function ($q) use ($search) {
                $q->where(function ($sub) use ($search) {
                    $sub->where('booking_code', 'like', "%{$search}%")
                        ->orWhere('customer_name', 'like', "%{$search}%")
                        ->orWhere('customer_phone', 'like', "%{$search}%")
                        ->orWhere('notes', 'like', "%{$search}%");
                });
            })
            ->orderBy('start_time')
            ->get()
            ->map(fn (Booking $b) => $this->serializeTask($b))
            ->all();

        $today = today();
        $todayBookings = Booking::with(['barber:id,name'])
            ->where('barber_id', $barber->id)
            ->whereDate('booking_date', $today->toDateString())
            ->orderBy('start_time')
            ->get();

        $activeTask = $todayBookings->firstWhere('status', 'in_progress')
            ?? $todayBookings->first(fn (Booking $b) => in_array($b->status, ['confirmed', 'pending'], true));

        $upcomingTasks = Booking::with(['barber:id,name'])
            ->where('barber_id', $barber->id)
            ->whereDate('booking_date', '>', $today->toDateString())
            ->whereDate('booking_date', '<=', $today->copy()->addDays(14)->toDateString())
            ->where('status', '!=', 'cancelled')
            ->orderBy('booking_date')
            ->orderBy('start_time')
            ->limit(20)
            ->get()
            ->map(fn (Booking $b) => $this->serializeTask($b))
            ->all();

        return Inertia::render('Kapster/Tasks/Index', [
            'kapster' => [
                'id' => $barber->id,
                'name' => $barber->name,
                'role' => $barber->role,
                'specialty' => $barber->specialty,
                'experience' => $barber->experience,
                'work_days' => $barber->work_days,
                'photo_url' => $barber->photo_url,
                'is_active' => $barber->is_active,
            ],
            'selectedDate' => $selectedDate->toDateString(),
            'selectedDateFormatted' => $selectedDate->translatedFormat('l, d M Y'),
            'todayDate' => $today->toDateString(),
            'tomorrowDate' => $today->copy()->addDay()->toDateString(),
            'dayTasks' => $dayTasks,
            'activeTask' => $activeTask ? $this->serializeTask($activeTask) : null,
            'upcomingTasks' => $upcomingTasks,
            'statuses' => Booking::STATUSES,
            'filters' => [
                'date' => $selectedDate->toDateString(),
                'status' => $status,
                'search' => $search,
            ],
            'stats' => [
                'today_total' => $todayBookings->where('status', '!=', 'cancelled')->count(),
                'today_waiting' => $todayBookings->whereIn('status', ['pending', 'confirmed'])->count(),
                'today_in_progress' => $todayBookings->where('status', 'in_progress')->count(),
                'today_completed' => $todayBookings->where('status', 'completed')->count(),
            ],
        ]);
    }

    public function updateStatus(Request $request, Booking $booking): RedirectResponse
    {
        $barber = $request->user()?->barber;

        abort_unless($barber !== null && $booking->barber_id === $barber->id, 403, 'Anda hanya dapat memperbarui tugas milik Anda sendiri.');

        if ($booking->status === 'cancelled') {
            return back()->with('error', "Tugas {$booking->booking_code} sudah dibatalkan oleh admin.");
        }

        $validated = $request->validate([
            'status' => ['required', Rule::in(self::ALLOWED_STATUSES)],
        ]);

        $booking->update(['status' => $validated['status']]);

        return back()->with('success', "Status tugas {$booking->booking_code} diubah menjadi {$booking->statusLabel()}.");
    }

    private function parseDate(string $dateParam): CarbonInterface
    {
        if ($dateParam !== '') {
            try {
                return Carbon::createFromFormat('Y-m-d', $dateParam)->startOfDay();
            } catch (\Throwable) {
                // Fallback to today if invalid date format
            }
        }

        return today();
    }

    /**
     * @return array<string, mixed>
     */
    private function serializeTask(Booking $b): array
    {
        return [
            'id' => $b->id,
            'booking_code' => $b->booking_code,
            'customer_name' => $b->customer_name,
            'customer_phone' => $b->customer_phone,
            'barber_id' => $b->barber_id,
            'barber_name' => $b->barber?->name ?? '-',
            'booking_date' => $b->booking_date->toDateString(),
            'booking_date_formatted' => $b->booking_date->translatedFormat('d M Y'),
            'start_time' => $b->start_time,
            'end_time' => $b->end_time,
            'duration_minutes' => $b->duration_minutes,
            'status' => $b->status,
            'status_label' => $b->statusLabel(),
            'notes' => $b->notes ?? '',
            'whatsapp_url' => $b->whatsappReminderUrl(),
        ];
    }
}
